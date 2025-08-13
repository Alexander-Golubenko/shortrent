from django.db import models
from django.utils import timezone
from apps.users.models import CustomUser
from apps.listings.models import Listing

class Booking(models.Model):
    """
    Represents a booking request by a tenant for a specific listing.
    """
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("waiting_confirmation", "Waiting confirmation"),
        ("accepted", "Accepted"),
        ("declined", "Declined"),
        ("cancelled_by_owner", "Cancelled by Owner"),
        ("cancelled_by_user", "Cancelled by User"),
    ]

    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name="listing_bookings")
    tenant = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name="user_bookings")
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default="pending")
    check_in = models.DateField()  # Start date of booking
    check_out = models.DateField()  # End date of booking
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        """
        String representation of a Booking.
        """
        return f"{self.tenant.email} -> {self.listing.title} ({self.status})"

class BookingHistory(models.Model):
    """
    Log entry for changes in booking status.
    """
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name="status_changes")
    old_status = models.CharField(max_length=30)
    new_status = models.CharField(max_length=30)
    changed_at = models.DateTimeField(auto_now_add=True)
    changed_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True)

    class Meta:
        verbose_name_plural = "Booking history"

    def __str__(self) -> str:
        """
        String representation of a BookingHistory entry.
        """
        return f"{self.booking} changed from {self.old_status} to {self.new_status}"

class BookingConfirmation(models.Model):
    """
    Stores the confirmation code for a booking accepted by the owner.

    The tenant must confirm this code within 24 hours to finalize the booking.
    """
    booking = models.OneToOneField(
        Booking,
        on_delete=models.CASCADE,
        related_name="confirmation"
    )
    code = models.CharField(max_length=10)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_confirmed = models.BooleanField(default=False)
    confirmed_at = models.DateTimeField(blank=True, null=True)

    def is_expired(self) -> bool:
        """
        Returns True if the confirmation code has expired.
        """
        return timezone.now() > self.expires_at

    def __str__(self) -> str:
        """
        String representation of a BookingConfirmation entry.
        """
        return (
            f"Confirmation for booking {self.booking.id}: "
            f"{'confirmed' if self.is_confirmed else 'pending'}, "
            f"expires at {self.expires_at}"
        )




