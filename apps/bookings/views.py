from django.db.models import QuerySet
from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.views import APIView
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
from django.utils import timezone
from datetime import timedelta

from rest_framework.generics import ListAPIView

from apps.bookings.models import Booking, BookingHistory, BookingConfirmation
from apps.bookings.serializers import (
    BookingSerializer,
    BookingCreateSerializer,
    BookingProcessSerializer,
    BookingHistorySerializer,
    BookingConfirmationSerializer,
    BookingCodeConfirmSerializer
)
from apps.users.emails import (
    send_booking_created_email,
    send_booking_accepted_email,
    send_booking_rejected_email,
    send_booking_cancelled_email
)
from apps.bookings.services import change_booking_status
from apps.verification.utils import generate_confirmation_code

class BookingViewSet(viewsets.ModelViewSet):
    """
    ViewSet for retrieving, updating, and deleting a single booking.
    List is disabled; all list requests should use dedicated tenant or landlord endpoints.
    """
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self) -> "QuerySet":
        """
        Forbid list action; only retrieve/update/destroy allowed for specific bookings.
        """
        if self.action == 'list':
            return Booking.objects.none()
        return Booking.objects.all()

    def retrieve(self, request, *args, **kwargs) -> Response:
        """
        Allow tenant to view their own booking, forbid others.
        """
        instance = self.get_object()
        user = request.user
        if instance.tenant != user:
            raise PermissionDenied("You can view only your own bookings.")
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    def update(self, request, *args, **kwargs) -> Response:
        """
        Allow tenant to update their own booking (if permitted by status).
        """
        instance = self.get_object()
        user = request.user
        if instance.tenant != user:
            raise PermissionDenied("You can update only your own bookings.")
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs) -> Response:
        """
        Allow tenant to delete their own booking.
        """
        instance = self.get_object()
        user = request.user
        if instance.tenant != user:
            raise PermissionDenied("You can delete only your own bookings.")
        return super().destroy(request, *args, **kwargs)

    @swagger_auto_schema(
        operation_summary="Create a new booking",
        operation_description="Creates a new booking for a listing if dates are available.",
        responses={201: BookingSerializer()}
    )
    def create(self, request, *args, **kwargs) -> Response:
        serializer = BookingCreateSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        booking = serializer.save()

        send_booking_created_email(
            booking.listing.owner.email,
            booking.tenant.email,
            booking.listing.title,
            booking.check_in,
            booking.check_out
        )

        return Response(
            BookingSerializer(booking, context={"request": request}).data,
            status=status.HTTP_201_CREATED
        )

    @swagger_auto_schema(
        method="post",
        request_body=BookingProcessSerializer,
        responses={
            200: openapi.Response(description="Processed"),
            400: "Invalid request or not allowed"
        },
        operation_summary="Owner decision (accept/reject)",
        operation_description=(
            "Owner decides on booking: {\"decision\": \"accept\"} or {\"decision\": \"reject\"}. "
            "On accept: status → waiting_confirmation, code sent to tenant; "
            "on reject: status → declined, tenant notified."
        )
    )
    @action(
        detail=True,
        methods=["post"],
        url_path="process",
        permission_classes=[permissions.IsAuthenticated]
    )
    def process(self, request, pk=None) -> Response:
        booking = self.get_object()
        user = request.user

        if booking.listing.owner != user:
            raise PermissionDenied("Only the owner of the listing can process this booking.")

        serializer = BookingProcessSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        decision = serializer.validated_data["decision"]

        if booking.status != "pending":
            return Response(
                {"detail": "Booking must be in pending status."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if decision == "accept":
            change_booking_status(booking, "waiting_confirmation", user)
            code = generate_confirmation_code()
            BookingConfirmation.objects.create(
                booking=booking,
                code=code,
                expires_at=timezone.now() + timedelta(hours=24)
            )
            send_booking_accepted_email(
                booking.tenant.email,
                booking.listing.title,
                code
            )
            return Response({"detail": "Booking accepted. Confirmation code sent to tenant."})

        if decision == "reject":
            change_booking_status(booking, "declined", user)
            send_booking_rejected_email(
                booking.tenant.email,
                booking.listing.title
            )
            return Response({"detail": "Booking declined."})

        return Response(
            {"detail": "Decision must be 'accept' or 'reject'."},
            status=status.HTTP_400_BAD_REQUEST
        )

    @swagger_auto_schema(
        operation_summary="Get booking history",
        operation_description="Returns status change history for the booking."
    )
    @action(
        detail=True,
        methods=["get"],
        url_path="history",
        permission_classes=[permissions.IsAuthenticated]
    )
    def history(self, request, pk=None) -> Response:
        booking = self.get_object()
        queryset = BookingHistory.objects.filter(booking=booking).order_by("-changed_at")
        serializer = BookingHistorySerializer(queryset, many=True)
        return Response(serializer.data)

    @swagger_auto_schema(
        operation_summary="Tenant cancels their booking",
        operation_description="Tenant can cancel their own booking if allowed."
    )
    @action(
        detail=True,
        methods=["post"],
        url_path="cancel",
        permission_classes=[permissions.IsAuthenticated]
    )
    def cancel(self, request, pk=None) -> Response:
        booking = self.get_object()
        user = request.user
        if booking.tenant != user:
            raise PermissionDenied("You can cancel only your own booking.")

        if booking.status in ["pending", "waiting_confirmation"]:
            change_booking_status(booking, "cancelled_by_user", user)
            send_booking_cancelled_email(
                booking.listing.owner.email,
                booking.listing.title
            )
            return Response({"detail": "Booking cancelled by user."})

        if booking.status == "accepted":
            if booking.status_changes.filter(new_status="accepted").exists():
                accepted_history = booking.status_changes.filter(new_status="accepted").latest("changed_at")
                time_since_accept = timezone.now() - accepted_history.changed_at
                if time_since_accept.total_seconds() > 24 * 3600:
                    return Response(
                        {"detail": "You can only cancel within 24 hours after acceptance."},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                change_booking_status(booking, "cancelled_by_user", user)
                send_booking_cancelled_email(
                    booking.listing.owner.email,
                    booking.listing.title
                )
                return Response({"detail": "Booking cancelled by user within 24 hours after acceptance."})

        return Response(
            {"detail": "Cannot cancel at this stage."},
            status=status.HTTP_400_BAD_REQUEST
        )

class TenantBookingListView(ListAPIView):
    """
    Returns all bookings where the current user is tenant.
    """
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self) -> "QuerySet":
        return Booking.objects.filter(tenant=self.request.user)

class LandlordBookingListView(ListAPIView):
    """
    Returns all bookings for listings owned by the current user (landlord).
    """
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self) -> "QuerySet":
        return Booking.objects.filter(listing__owner=self.request.user)

class BookingCodeConfirmView(APIView):
    permission_classes = [IsAuthenticated]

    @swagger_auto_schema(
        operation_summary="Confirm booking with code",
        operation_description="Tenant submits code to confirm accepted booking. Returns confirmation status.",
        request_body=BookingCodeConfirmSerializer,
        responses={
            200: BookingConfirmationSerializer,
            400: openapi.Response(description="Validation error"),
            404: openapi.Response(description="Booking not found")
        }
    )
    def post(self, request) -> Response:
        serializer = BookingCodeConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        booking = serializer.validated_data["booking"]
        confirmation = serializer.validated_data["confirmation"]

        if booking.tenant != request.user:
            raise PermissionDenied("You can confirm only your own booking.")

        confirmation.is_confirmed = True
        confirmation.confirmed_at = timezone.now()
        confirmation.save(update_fields=["is_confirmed", "confirmed_at"])

        change_booking_status(booking, "accepted", request.user)

        response_serializer = BookingConfirmationSerializer(confirmation)
        return Response(response_serializer.data, status=status.HTTP_200_OK)

class BookingHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint for viewing booking status change history.

    - Tenant: sees history only for their own bookings.
    - Landlord: sees history for bookings related to their listings.
    - Admin: sees all histories.
    """
    queryset = BookingHistory.objects.all().order_by('-changed_at')
    serializer_class = BookingHistorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self) -> "QuerySet":
        user = self.request.user
        if user.is_staff or user.is_superuser:
            return self.queryset
        if user.role == 'tenant':
            return self.queryset.filter(booking__tenant=user)
        if user.role == 'landlord':
            return self.queryset.filter(booking__listing__owner=user)
        raise PermissionDenied("You do not have permission to view booking histories.")









