import pytest
from django.urls import reverse

@pytest.mark.django_db
def test_search_query_log(tenant_user, api_client):
    api_client.force_authenticate(user=tenant_user)
    url = reverse("search-log")
    data = {"query_text": "apartment", "user": tenant_user.id}
    response = api_client.post(url, data)
    assert response.status_code == 201

@pytest.mark.django_db
def test_popular_listings(tenant_user, api_client):
    api_client.force_authenticate(user=tenant_user)
    url = reverse("popular-listings")
    response = api_client.get(url)
    assert response.status_code == 200

@pytest.mark.django_db
def test_popular_queries(tenant_user, api_client):
    api_client.force_authenticate(user=tenant_user)
    url = reverse("popular-queries")
    response = api_client.get(url)
    assert response.status_code == 200
