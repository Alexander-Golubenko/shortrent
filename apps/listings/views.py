from rest_framework import viewsets, permissions, status, generics
from rest_framework.filters import OrderingFilter
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly, IsAuthenticated
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.views import APIView
from django.db.models import Q, Min, Max
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from django.core.cache import cache
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi

from apps.analytics.models import SearchQueryLog
from apps.listings.models import Listing, PropertyImage, PropertyAddress, AddressAccess
from apps.listings.serializers import (
    ListingSerializer,
    ListingCreateSerializer,
    PropertyImageSerializer,
    PropertyAddressSerializer,
    SecureListingSerializer,
    UserListingPreviewSerializer,
    GuestListingPreviewSerializer,
)
from apps.listings.permissions import IsLandlordOrAdmin, IsListingOwner
from apps.listings.filters import ListingFilter
from apps.listings.utils import increment_views_count
from apps.listings.pagination import ListingCursorPagination
from apps.reference.models import City
from apps.users.authentication import CookieJWTAuthentication
from apps.users.utils import get_user_access_flags
from apps.users.emails import send_address_claim_email
from apps.verification.utils import create_or_refresh_claim
from rest_framework.request import Request
from PIL import Image
from io import BytesIO

class ListingViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing property listings.
    Handles creation, listing, detail view, update, deletion and filtering.
    Dynamic serializer and permission logic depending on user role.
    """
    queryset = Listing.objects.all()
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = ListingFilter
    pagination_class = ListingCursorPagination
    ordering = ["-created_at"]
    ordering_fields = ['created_at', 'views_count', 'average_rating']

    def get_permissions(self) -> list:
        if self.action == 'create':
            return [IsLandlordOrAdmin()]
        elif self.action in ['update', 'partial_update', 'destroy']:
            return [IsAuthenticatedOrReadOnly(), IsListingOwner()]
        return super().get_permissions()

    def get_serializer_class(self):
        user = self.request.user
        if self.action in ['create', 'update', 'partial_update']:
            return ListingCreateSerializer
        elif self.action == 'retrieve':
            owner = None
            try:
                instance = self.get_object()
                owner = getattr(instance, 'owner', None)
            except Exception:
                pass
            flags = get_user_access_flags(user, owner=owner)
            if flags["is_admin"]:
                return ListingSerializer
            elif flags["is_owner"]:
                return SecureListingSerializer
            raise PermissionDenied("You do not have permission to view this listing detail.")
        elif self.action == 'list':
            if not user or not user.is_authenticated:
                return GuestListingPreviewSerializer
            return UserListingPreviewSerializer
        return ListingSerializer

    @swagger_auto_schema(
        manual_parameters=[
            openapi.Parameter('q', openapi.IN_QUERY, description="Search text", type=openapi.TYPE_STRING),
            openapi.Parameter('price_min', openapi.IN_QUERY, type=openapi.TYPE_NUMBER),
            openapi.Parameter('price_max', openapi.IN_QUERY, type=openapi.TYPE_NUMBER),
            openapi.Parameter('rooms_min', openapi.IN_QUERY, type=openapi.TYPE_INTEGER),
            openapi.Parameter('rooms_max', openapi.IN_QUERY, type=openapi.TYPE_INTEGER),
            openapi.Parameter('property_type', openapi.IN_QUERY, type=openapi.TYPE_STRING),
            openapi.Parameter('city', openapi.IN_QUERY, type=openapi.TYPE_STRING),
            openapi.Parameter('region', openapi.IN_QUERY, type=openapi.TYPE_STRING)
        ],
        operation_summary="Filter and search listings",
        operation_description="Supports filtering by price, rooms, type, city, region, and searching by title/description.",
    )
    def get_queryset(self):
        """
        Return filtered queryset for /api/listings/.
        Excludes inactive listings unless owner or admin accesses explicitly.
        """
        queryset = super().get_queryset()
        query = self.request.query_params.get("q")

        user = self.request.user if self.request.user.is_authenticated else None
        if query and query.strip() and self.request.user.is_authenticated:
            SearchQueryLog.objects.create(
                user=user,
                query_text=query.strip(),
                searched_at=timezone.now()
            )

        # Apply search filtering
        if query:
            words = query.strip().split()
            if len(words) == 1:
                queryset = queryset.filter(
                    Q(title__icontains=query) | Q(description__icontains=query)
                )
            else:
                for word in words:
                    queryset = queryset.filter(
                        Q(title__icontains=word) | Q(description__icontains=word)
                    )

        # Apply visibility restriction for non-admin/non-owner
        if self.action == "list":
            user = self.request.user
            if not user.is_authenticated or not user.is_staff:
                queryset = queryset.filter(is_active=True)

        return queryset

    @swagger_auto_schema(
        operation_summary="Create a new listing",
        operation_description="Allows landlords or admins to create a real estate listing with address and amenities.",
        responses={201: openapi.Response(description="Listing created")}
    )
    def perform_create(self, serializer: ListingCreateSerializer) -> None:
        serializer.save(owner=self.request.user)

    @swagger_auto_schema(
        operation_summary="Retrieve listing details",
        operation_description="Retrieves detailed information about a listing and increments its views_count.",
        responses={200: openapi.Response(description="Listing details returned")}
    )
    def retrieve(self, request: Request, *args, **kwargs) -> Response:
        instance = self.get_object()
        flags = get_user_access_flags(request.user, instance.owner)

        if not flags["is_admin"] and not flags["is_owner"]:
            raise PermissionDenied("Only the landlord or admin can access full listing details.")

        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    @swagger_auto_schema(
        operation_summary="Preview listing for public access",
        operation_description="Provides limited or full listing preview depending on authentication."
    )
    @action(
        detail=True,
        methods=["get"],
        url_path="preview",
        permission_classes=[permissions.AllowAny]
    )
    def preview(self, request: Request, pk: str = None) -> Response:
        listing = self.get_object()
        user = request.user

        increment_views_count(listing)

        if not listing.is_active and not (user.is_authenticated and (user == listing.owner or user.is_staff)):
            raise PermissionDenied("This listing is not active.")

        if user and user.is_authenticated:
            serializer = UserListingPreviewSerializer(listing, context={"request": request})
        else:
            serializer = GuestListingPreviewSerializer(listing, context={"request": request})

        return Response(serializer.data)

    @swagger_auto_schema(
        operation_summary="Get listings of current user",
        operation_description="Returns all listings created by the authenticated user.",
        responses={200: openapi.Response(description="User listings returned")}
    )
    @action(
        detail=False,
        methods=["get"],
        url_path="my",
        permission_classes=[IsAuthenticated],
        authentication_classes=[CookieJWTAuthentication]
    )
    def my_listings(self, request: Request) -> Response:
        queryset = self.get_queryset().filter(owner=request.user)
        if not queryset.exists():
            return Response(
                {"detail": "You don't have any listings yet."},
                status=status.HTTP_200_OK
            )
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

class PropertyImageViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing property images.
    Only owners and admins can modify images. Max 10 images per listing.
    """
    queryset = PropertyImage.objects.all()
    serializer_class = PropertyImageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer: PropertyImageSerializer) -> None:
        user = self.request.user
        try:
            listing = serializer.validated_data["listing"]
        except KeyError:
            raise ValidationError("Missing listing field or invalid ID.")

        image = serializer.validated_data.get("image")

        if listing.owner != user and user.role != "admin":
            raise PermissionDenied("You can only upload images to your own listings.")

        if listing.property_images.count() >= 10:
            raise ValidationError("You can only upload up to 10 images per listing.")

        if image.size > 5 * 1024 * 1024:
            raise ValidationError("Image size must not exceed 5MB.")

        try:
            image.file.seek(0)
            img = Image.open(BytesIO(image.read()))
            image_format = img.format.lower()
        except Exception:
            raise ValidationError("Cannot read image file.")

        allowed_types = ['jpeg', 'png', 'gif', 'bmp', 'webp']
        if image_format not in allowed_types:
            raise ValidationError(f"Unsupported image format: {image_format}. Allowed: {', '.join(allowed_types)}")

        image.file.seek(0)
        serializer.save()

    def get_permissions(self) -> list:
        if self.action in ['update', 'partial_update', 'destroy']:
            return [permissions.IsAuthenticated()]
        return super().get_permissions()

    def perform_update(self, serializer: PropertyImageSerializer) -> None:
        instance = self.get_object()
        user = self.request.user
        if instance.listing.owner != user and user.role != "admin":
            raise PermissionDenied("You can only update images for your own listings.")
        serializer.save()

    def perform_destroy(self, instance: PropertyImage) -> None:
        user = self.request.user
        if instance.listing.owner != user and user.role != "admin":
            raise PermissionDenied("You can only delete images from your own listings.")
        instance.delete()

class PropertyAddressViewSet(viewsets.ModelViewSet):
    """
       ViewSet for managing property addresses.
       Handles creation with duplication check and address claims.
       Returns only addresses accessible to the current user.
       """
    serializer_class = PropertyAddressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """
        Return addresses that the user owns or has access to.
        """
        user = self.request.user

        # Admin sees all addresses
        if user.is_staff or user.role == 'admin':
            return PropertyAddress.objects.all()

        # Regular users see only addresses they own or have access to
        from apps.listings.models import AddressAccess

        # Get addresses where user is owner OR has access
        owned_addresses = PropertyAddress.objects.filter(owner=user)
        accessed_addresses = PropertyAddress.objects.filter(
            id__in=AddressAccess.objects.filter(user=user).values_list('address_id', flat=True)
        )

        return (owned_addresses | accessed_addresses).distinct()

    @swagger_auto_schema(
        operation_summary="Create a property address",
        operation_description="Allows an authenticated user to register a property address.",
        responses={201: openapi.Response(description="Address created")}
    )
    def create(self, request: Request, *args, **kwargs) -> Response:
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        existing_address = PropertyAddress.objects.filter(
            country=serializer.validated_data['country'],
            region=serializer.validated_data['region'],
            city=serializer.validated_data['city'],
            street=serializer.validated_data['street'],
            house_number=serializer.validated_data['house_number'],
            apartment_number=serializer.validated_data.get('apartment_number')
        ).first()

        if existing_address:
            claim = create_or_refresh_claim(existing_address, request.user)
            send_address_claim_email(
                owner_email=existing_address.owner.email,
                tenant_email=request.user.email,
                address_str=str(existing_address),
                code=claim.code
            )
            return Response(
                {"detail": "This address already exists. A confirmation code has been sent to the current owner. Please enter it to claim ownership."},
                status=status.HTTP_202_ACCEPTED
            )

        address = serializer.save(owner=request.user)
        AddressAccess.objects.create(user=request.user, address=address)

        if request.user.role == "tenant":
            request.user.role = "landlord"
            request.user.save(update_fields=["role"])

        return Response(self.get_serializer(address).data, status=status.HTTP_201_CREATED)


class FilterOptionsView(APIView):
    """
    Returns dynamic filter options for listings search.
    Provides min/max prices, cities, property types, and rooms range.
    Cached for 1 hour for performance.
    """
    permission_classes = [IsAuthenticated]

    @swagger_auto_schema(
        operation_summary="Get filter options",
        operation_description="Returns dynamic filter options including price ranges, "
                              "cities, property types for search filters.",
        responses={
            200: openapi.Response(
                description="Filter options returned successfully",
                examples={
                    "application/json": {
                        "price_ranges": {
                            "daily": {"min": 25, "max": 850},
                            "monthly": {"min": 400, "max": 4200}
                        },
                        "rooms_range": {"min": 1, "max": 5},
                        "property_types": [
                            {"value": "apartment", "label": "Apartment"},
                            {"value": "house", "label": "House"}
                        ],
                        "cities": [
                            {"id": 1, "name": "Berlin"},
                            {"id": 2, "name": "Munich"}
                        ]
                    }
                }
            )
        }
    )
    def get(self, request) -> Response:
        """
        Get filter options with 1-hour caching.
        """
        # Check cache first
        cache_key = 'listing_filter_options'
        cached_data = cache.get(cache_key)

        if cached_data:
            return Response(cached_data, status=status.HTTP_200_OK)

        # Get active listings only
        active_listings = Listing.objects.filter(is_active=True)

        # Calculate price ranges for daily rentals
        daily_prices = active_listings.filter(price_type='daily').aggregate(
            min_price=Min('price'),
            max_price=Max('price')
        )

        # Calculate price ranges for monthly rentals
        monthly_prices = active_listings.filter(price_type='monthly').aggregate(
            min_price=Min('price'),
            max_price=Max('price')
        )

        # Calculate rooms range
        rooms_range = active_listings.aggregate(
            min_rooms=Min('rooms'),
            max_rooms=Max('rooms')
        )

        # Get all cities from reference data
        cities = list(City.objects.all().values('id', 'name').order_by('name'))

        # Get property types from model choices
        property_types = [
            {"value": choice[0], "label": choice[1]}
            for choice in Listing.PROPERTY_TYPE_CHOICES
        ]

        # Build response data
        filter_options = {
            "price_ranges": {
                "daily": {
                    "min": float(daily_prices['min_price']) if daily_prices['min_price'] else 0,
                    "max": float(daily_prices['max_price']) if daily_prices['max_price'] else 1000
                },
                "monthly": {
                    "min": float(monthly_prices['min_price']) if monthly_prices['min_price'] else 0,
                    "max": float(monthly_prices['max_price']) if monthly_prices['max_price'] else 5000
                }
            },
            "rooms_range": {
                "min": rooms_range['min_rooms'] if rooms_range['min_rooms'] else 1,
                "max": rooms_range['max_rooms'] if rooms_range['max_rooms'] else 10
            },
            "property_types": property_types,
            "cities": cities
        }

        # Cache for 1 hour
        cache.set(cache_key, filter_options, 3600)

        return Response(filter_options, status=status.HTTP_200_OK)








