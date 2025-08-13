from django.db import models
from apps.users.models import CustomUser
from apps.listings.models import Listing
from apps.bookings.models import Booking


class Review(models.Model):
    """
    Review left by a tenant after a completed booking.
    Only one review is allowed per booking.
    """
    tenant = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name="reviews")
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name="reviews")
    booking = models.OneToOneField(Booking, on_delete=models.CASCADE, related_name="review")
    rating = models.PositiveSmallIntegerField()
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["booking"], name="unique_review_per_booking")
        ]

    def __str__(self) -> str:
        return f"Review by {self.tenant.email} on {self.listing.title}"

