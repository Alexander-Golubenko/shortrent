from rest_framework import serializers
from django.utils import timezone
from apps.reviews.models import Review
from apps.bookings.models import Booking
from apps.listings.models import Listing
from apps.users.models import CustomUser


class ReviewSerializer(serializers.ModelSerializer):
    """
    Serializer for creating and validating user reviews on listings.
    Ensures only the tenant of a completed booking can leave a review.
    """

    class Meta:
        model = Review
        fields = [
            'id', 'tenant', 'listing', 'booking',
            'rating', 'comment', 'created_at'
        ]
        read_only_fields = [
            'id', 'tenant', 'created_at'
        ]

    def validate_rating(self, value: int) -> int:
        """
        Validate that the rating is within the accepted range (1 to 5).

        Args:
            value (int): Rating value submitted by user.

        Returns:
            int: Validated rating value.

        Raises:
            serializers.ValidationError: If rating is out of bounds.
        """
        if not 1 <= value <= 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value

    def validate(self, data: dict) -> dict:
        """
        Validate the review data:
        - Ensure the booking belongs to the user.
        - Ensure the booking has ended.
        - Ensure the booking matches the listing.

        Args:
            data (dict): Validated serializer input.

        Returns:
            dict: Cleaned and validated data.

        Raises:
            serializers.ValidationError: If validation fails.
        """
        booking: Booking = data.get("booking")
        listing: Listing = data.get("listing")
        user: CustomUser = self.context['request'].user

        if booking.tenant != user:
            raise serializers.ValidationError("You can only review your own bookings.")

        if booking.check_out >= timezone.now().date():
            raise serializers.ValidationError("You can only review a booking after it has ended.")

        if booking.listing != listing:
            raise serializers.ValidationError("Booking does not belong to this listing.")

        return data

    def create(self, validated_data: dict) -> Review:
        """
        Create a new review and associate it with the current user.

        Args:
            validated_data (dict): Validated review data.

        Returns:
            Review: Newly created review instance.
        """
        validated_data["tenant"] = self.context["request"].user
        return super().create(validated_data)


