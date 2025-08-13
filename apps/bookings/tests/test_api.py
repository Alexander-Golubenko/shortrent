import pytest
from django.urls import reverse
from datetime import date, timedelta

@pytest.mark.django_db
class TestBookingAPI:
    def test_create_booking(self, tenant_user, listing_factory, api_client):
        """Создание бронирования возвращает 201."""
        listing = listing_factory(is_active=True)
        api_client.force_authenticate(user=tenant_user)
        url = reverse("booking-list")
        data = {
            "listing": listing.id,
            "check_in": (date.today() + timedelta(days=1)).isoformat(),
            "check_out": (date.today() + timedelta(days=2)).isoformat(),
        }
        response = api_client.post(url, data)
        assert response.status_code == 201

    def test_booking_overlap(self, tenant_user, listing_factory, booking_factory, api_client):
        """Наложение дат выдаёт 400."""
        listing = listing_factory(is_active=True)
        # create a booking
        booking_factory(
            listing=listing,
            check_in=date.today() + timedelta(days=1),
            check_out=date.today() + timedelta(days=3),
        )
        api_client.force_authenticate(user=tenant_user)
        url = reverse("booking-list")
        data = {
            "listing": listing.id,
            "check_in": (date.today() + timedelta(days=2)).isoformat(),
            "check_out": (date.today() + timedelta(days=4)).isoformat(),
        }
        response = api_client.post(url, data)
        assert response.status_code == 400
        assert "overlap" in str(response.data).lower()

    def test_booking_confirm_code(self, tenant_user, booking_factory, booking_confirmation_factory, api_client):
        """Подтверждение кода брони возвращает 200."""
        # Booking must have status="waiting_confirmation" !!!
        booking = booking_factory(tenant=tenant_user, status="waiting_confirmation")
        confirmation = booking_confirmation_factory(booking=booking, is_confirmed=False)
        api_client.force_authenticate(user=tenant_user)
        url = reverse("booking-confirm")
        data = {"booking_id": booking.id, "code": confirmation.code}
        response = api_client.post(url, data)
        assert response.status_code == 200


