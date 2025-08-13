import pytest
from apps.bookings.models import BookingHistory

@pytest.mark.django_db
def test_booking_history_creation(booking_factory, tenant_user):
    booking = booking_factory()
    history = BookingHistory.objects.create(
        booking=booking,
        old_status="pending",
        new_status="accepted",
        changed_by=tenant_user,
    )
    assert history.booking == booking

@pytest.mark.django_db
def test_booking_confirmation_expired(booking_confirmation_factory):
    confirmation = booking_confirmation_factory()
    assert hasattr(confirmation, "is_expired")
