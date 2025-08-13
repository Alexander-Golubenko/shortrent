import pytest
from django.urls import reverse
from PIL import Image

@pytest.mark.django_db
class TestListingsAPI:
    def test_my_listings_endpoint(self, landlord_user, listing_factory, api_client):
        """My listings: 200 or list or detail."""
        api_client.force_authenticate(user=landlord_user)
        listing_factory(owner=landlord_user)
        url = '/api/listings/my/'
        response = api_client.get(url)
        assert response.status_code == 200
        assert (
            isinstance(response.data, list)
            or "results" in response.data
            or "detail" in response.data
        )

    def test_add_property_image(self, landlord_user, listing_factory, tmp_path, api_client):
        """Add an image: 201."""
        api_client.force_authenticate(user=landlord_user)
        listing = listing_factory(owner=landlord_user)
        url = reverse("property-image-list")
        img_path = tmp_path / "img.png"
        img = Image.new("RGB", (10, 10), color=(255, 0, 0))
        img.save(img_path, format="PNG")
        with img_path.open("rb") as img_file:
            data = {"listing": listing.id, "image": img_file}
            response = api_client.post(url, data, format="multipart")
        assert response.status_code == 201
