from apps.bookings.models import Booking, BookingHistory
from apps.users.models import CustomUser

def change_booking_status(booking: Booking, new_status: str, changed_by: CustomUser) -> None:
    """
    Change the status of a booking and log this change in BookingHistory.

    Args:
        booking (Booking): The booking instance to update.
        new_status (str): The new status to set for the booking.
        changed_by (CustomUser): User who performed the status change.

    This function ensures both the booking object and its status change history
    are updated in the database for traceability.
    """
    old_status = booking.status
    booking.status = new_status
    booking.save(update_fields=["status"])

    BookingHistory.objects.create(
        booking=booking,
        old_status=old_status,
        new_status=new_status,
        changed_by=changed_by,
    )