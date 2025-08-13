from rest_framework import serializers
from apps.bookings.models import Booking, BookingHistory, BookingConfirmation
from apps.listings.models import Listing
from apps.users.serializers import PublicUserSerializer
from django.utils import timezone

class BookingCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating a booking.
    Performs validation for owner, overlapping dates, and is_active.
    """
    class Meta:
        model = Booking
        fields = ['id', 'listing', 'check_in', 'check_out']

    def validate(self, data: dict) -> dict:
        user = self.context['request'].user
        listing = data.get('listing')
        check_in = data.get('check_in')
        check_out = data.get('check_out')

        if listing.owner == user:
            raise serializers.ValidationError("You cannot book your own listing.")

        if not listing.is_active:
            raise serializers.ValidationError("This listing is not active.")

        if check_in < timezone.now().date() or check_out < check_in:
            raise serializers.ValidationError("Invalid booking dates.")

        overlapping = Booking.objects.filter(
            listing=listing,
            status__in=['pending', 'waiting_confirmation', 'accepted'],
            check_out__gte=check_in,
            check_in__lte=check_out
        ).exists()
        if overlapping:
            raise serializers.ValidationError("The selected dates overlap with an existing booking.")

        return data

    def create(self, validated_data: dict) -> Booking:
        user = self.context['request'].user
        booking = Booking.objects.create(
            tenant=user,
            **validated_data,
            status='pending'
        )
        return booking

class BookingProcessSerializer(serializers.Serializer):
    """
    Serializer for processing (accept/reject) a booking by the owner.
    """
    decision = serializers.ChoiceField(choices=[("accept", "Accept"), ("reject", "Reject")])

    def validate_decision(self, value: str) -> str:
        if value not in ("accept", "reject"):
            raise serializers.ValidationError("Decision must be 'accept' or 'reject'.")
        return value

class BookingSerializer(serializers.ModelSerializer):
    """
    Serializer for booking detail and list views.
    """
    tenant = PublicUserSerializer(read_only=True)
    listing = serializers.PrimaryKeyRelatedField(queryset=Listing.objects.all())

    class Meta:
        model = Booking
        fields = [
            'id', 'tenant', 'listing', 'check_in', 'check_out',
            'status', 'created_at'
        ]
        read_only_fields = ['tenant', 'status', 'created_at']

class BookingHistorySerializer(serializers.ModelSerializer):
    """
    Serializer for booking status change history.
    """
    changed_by = PublicUserSerializer(read_only=True)

    class Meta:
        model = BookingHistory
        fields = [
            'id', 'booking', 'old_status', 'new_status',
            'changed_by', 'changed_at'
        ]
        read_only_fields = ['changed_at']

class BookingConfirmationSerializer(serializers.ModelSerializer):
    """
    Serializer for BookingConfirmation model.
    Returns confirmation code details for admin/API audit.
    """
    booking_id = serializers.IntegerField(source="booking.id", read_only=True)
    tenant = serializers.SerializerMethodField()
    listing = serializers.SerializerMethodField()

    class Meta:
        model = BookingConfirmation
        fields = [
            'id', 'booking_id', 'tenant', 'listing', 'code', 'created_at',
            'expires_at', 'is_confirmed', 'confirmed_at'
        ]
        read_only_fields = fields

    def get_tenant(self, obj):
        return obj.booking.tenant.email

    def get_listing(self, obj):
        return str(obj.booking.listing)

class BookingCodeConfirmSerializer(serializers.Serializer):
    """
    Serializer for code confirmation by tenant.
    Accepts booking ID and code, validates, and confirms booking.
    """
    booking_id = serializers.IntegerField()
    code = serializers.CharField(max_length=10)

    def validate(self, data):
        booking_id = data.get("booking_id")
        code = data.get("code")

        try:
            booking = Booking.objects.get(id=booking_id)
        except Booking.DoesNotExist:
            raise serializers.ValidationError("Booking not found.")

        if booking.status != "waiting_confirmation":
            raise serializers.ValidationError("Booking is not waiting for confirmation.")

        try:
            confirmation = booking.confirmation
        except BookingConfirmation.DoesNotExist:
            raise serializers.ValidationError("No confirmation code found for this booking.")

        if confirmation.is_confirmed:
            raise serializers.ValidationError("Booking already confirmed.")

        if confirmation.is_expired():
            raise serializers.ValidationError("Confirmation code has expired.")

        if code != confirmation.code:
            raise serializers.ValidationError("Invalid confirmation code.")

        # Pass booking and confirmation for use in view:
        data["booking"] = booking
        data["confirmation"] = confirmation
        return data



