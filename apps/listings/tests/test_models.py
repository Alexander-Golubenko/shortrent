import pytest
from apps.listings.models import AddressAccess

@pytest.mark.django_db
def test_address_owner_not_changed(property_address_factory, tenant_user, landlord_user):
    address = property_address_factory(owner=tenant_user)
    access = AddressAccess.objects.create(user=landlord_user, address=address)
    assert address.owner == tenant_user
    assert AddressAccess.objects.filter(address=address, user=landlord_user).exists()

@pytest.mark.django_db
def test_listing_str(listing_factory):
    listing = listing_factory(title="Test Listing")
    assert str(listing).startswith("Test Listing")
