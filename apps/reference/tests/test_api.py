import pytest
from django.urls import reverse

@pytest.mark.django_db
def test_list_countries(api_client):
    url = reverse("country-list")
    response = api_client.get(url)
    assert response.status_code == 200

@pytest.mark.django_db
def test_list_regions(api_client, country_factory):
    country = country_factory()
    url = reverse("region-list")
    response = api_client.get(url, {"country": country.id})
    assert response.status_code == 200

@pytest.mark.django_db
def test_list_amenities(api_client):
    url = reverse("amenity-list")
    response = api_client.get(url)
    assert response.status_code == 200
