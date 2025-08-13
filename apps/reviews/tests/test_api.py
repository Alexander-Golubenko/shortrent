import pytest
from datetime import date, timedelta
from django.urls import reverse

@pytest.mark.django_db
class TestReviewAPI:
    def test_create_review(self, tenant_user, listing_factory, booking_factory, api_client):
        """Man can do a review only when booking is gone."""
        api_client.force_authenticate(user=tenant_user)
        listing = listing_factory()
        # booking from tomorrow
        booking = booking_factory(
            listing=listing,
            tenant=tenant_user,
            status="accepted",
            check_in=date.today() - timedelta(days=5),
            check_out=date.today() - timedelta(days=1),
        )
        url = reverse("review-list")
        data = {
            "listing": listing.id,
            "booking": booking.id,
            "rating": 5,
            "comment": "Nice place"
        }
        response = api_client.post(url, data)
        assert response.status_code == 201

    def test_review_unique_per_booking(self, tenant_user, listing_factory, booking_factory, review_factory, api_client):
        """Second booking for the same address."""
        api_client.force_authenticate(user=tenant_user)
        listing = listing_factory()
        booking = booking_factory(
            listing=listing,
            tenant=tenant_user,
            status="accepted",
            check_in=date.today() - timedelta(days=5),
            check_out=date.today() - timedelta(days=1),
        )
        # first review
        review_factory(tenant=tenant_user, listing=listing, booking=booking)
        url = reverse("review-list")
        data = {"listing": listing.id, "booking": booking.id, "rating": 4}
        response = api_client.post(url, data)
        assert response.status_code == 400
        assert "unique" in str(response.data).lower()

