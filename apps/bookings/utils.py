from datetime import timedelta
from django.utils import timezone
from apps.bookings.models import Booking
from apps.users.models import CustomUser

def can_user_cancel(booking: Booking, user: CustomUser) -> bool:
    """
    Check if a tenant can cancel a booking within 24 hours after acceptance.

    Args:
        booking (Booking): The booking instance in question.
        user (CustomUser): The user attempting to cancel.

    Returns:
        bool: True if the booking is 'accepted', belongs to user, and is within 24h of acceptance; False otherwise.

    Used to enforce business logic on booking cancellation windows for tenants.
    """
    if booking.status != "accepted":
        return False
    if booking.tenant != user:
        return False
    time_since_accept = timezone.now() - booking.created_at
    return time_since_accept <= timedelta(hours=24)