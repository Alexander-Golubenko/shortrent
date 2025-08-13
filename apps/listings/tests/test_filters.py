import pytest
from apps.listings.filters import ListingFilter
from apps.listings.models import Listing

@pytest.mark.django_db
def test_listing_filter_price_range(listing_factory):
    listing_factory(price=100)
    listing_factory(price=200)
    queryset = Listing.objects.all()
    f = ListingFilter({"price_min": 150}, queryset=queryset)
    assert f.qs.count() == 1
    assert f.qs.first().price == 200
