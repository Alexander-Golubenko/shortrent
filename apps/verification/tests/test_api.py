import pytest
from rest_framework.test import APIClient
from django.urls import reverse
from apps.verification.models import AddressClaim
from apps.listings.models import AddressAccess
from conftest import property_address_factory


@pytest.mark.django_db
class TestAddressClaimAPI:
    def test_address_claim_create(self, tenant_user, property_address_factory, mocker, api_client):
        """When an address is_exist an email is sending."""
        address = property_address_factory()
        api_client.force_authenticate(user=tenant_user)
        mock_email = mocker.patch("apps.verification.views.send_address_claim_email")
        response = api_client.post(
            reverse("address-claim-create"),
            data={
                "address": address.id,
                "country": address.country_id,
                "region": address.region_id,
                "city": address.city_id,
                "street": address.street_id,
                "house_number": address.house_number,
                "apartment_number": address.apartment_number,
            }
        )
        from rest_framework import status
        assert response.status_code == status.HTTP_201_CREATED, response.data
        assert mock_email.called
        # object is real in db
        assert AddressClaim.objects.filter(address=address, claimant=tenant_user).exists()

    def test_address_claim_confirm(self, tenant_user, property_address_factory, address_claim_factory, mocker, api_client):
        """code_confirm gives an access and marks is_verified."""
        address = property_address_factory()
        claim = address_claim_factory(address=address, claimant=tenant_user, is_verified=False)
        api_client.force_authenticate(user=tenant_user)
        mocker.patch("apps.verification.utils.is_code_valid", return_value=True)
        url = reverse("address-claim-confirm")
        response = api_client.post(url, {"address": address.id, "code": claim.code})
        assert response.status_code == 200
        assert AddressAccess.objects.filter(user=tenant_user, address=address).exists()
        claim.refresh_from_db()
        assert claim.is_verified

