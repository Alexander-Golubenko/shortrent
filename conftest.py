"""
Global fixtures for Short Rent project tests.
"""
import pytest
import uuid
from datetime import date, timedelta
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient

from apps.users.models import CustomUser
from apps.reference.models import Country, Region, City, Street, ZipCode
from apps.listings.models import PropertyAddress, Listing
from apps.bookings.models import Booking, BookingConfirmation
from apps.reviews.models import Review
from apps.verification.models import AddressClaim

User = get_user_model()

@pytest.fixture
def user_factory(db):
    """Factory for creating users with unique emails."""
    def create_user(**kwargs):
        defaults = {
            "email": None,
            "password": "password123",
            "first_name": "",
            "last_name": "",
            "phone_number": "",
            "avatar": None,
            "role": "tenant",
            "is_email_confirmed": True,
        }
        defaults.update(kwargs)
        if not defaults["email"]:
            defaults["email"] = f"user_{uuid.uuid4().hex}@example.com"
        return User.objects.create_user(**defaults)
    return create_user

@pytest.fixture
def tenant_user(user_factory):
    return user_factory(role="tenant")

@pytest.fixture
def landlord_user(user_factory):
    return user_factory(role="landlord")

@pytest.fixture
def api_client():
    """DRF APIClient instance."""
    return APIClient()

@pytest.fixture
def country_factory(db):
    def create_country(**kwargs):
        defaults = {"name": "TestCountry"}
        defaults.update(kwargs)
        return Country.objects.create(**defaults)
    return create_country

@pytest.fixture
def region_factory(db, country_factory):
    def create_region(**kwargs):
        defaults = {"name": "TestRegion", "country": country_factory()}
        defaults.update(kwargs)
        return Region.objects.create(**defaults)
    return create_region

@pytest.fixture
def city_factory(db, region_factory):
    def create_city(**kwargs):
        defaults = {"name": "TestCity", "region": region_factory()}
        defaults.update(kwargs)
        return City.objects.create(**defaults)
    return create_city

@pytest.fixture
def street_factory(db, city_factory):
    def create_street(**kwargs):
        defaults = {"name": "TestStreet", "city": city_factory()}
        defaults.update(kwargs)
        return Street.objects.create(**defaults)
    return create_street

@pytest.fixture
def zipcode_factory(db, city_factory):
    def create_zipcode(**kwargs):
        defaults = {"code": "12345", "city": city_factory()}
        defaults.update(kwargs)
        return ZipCode.objects.create(**defaults)
    return create_zipcode

@pytest.fixture
def property_address_factory(db, tenant_user, country_factory, region_factory, city_factory, street_factory, zipcode_factory):
    def create_address(**kwargs):
        defaults = {
            "country": country_factory(),
            "region": region_factory(),
            "city": city_factory(),
            "street": street_factory(),
            "house_number": "1A",
            "apartment_number": None,
            "in_apartment_building": True,
            "zipcode": zipcode_factory(),
            "owner": tenant_user,
        }
        defaults.update(kwargs)
        return PropertyAddress.objects.create(**defaults)
    return create_address

@pytest.fixture
def listing_factory(db, landlord_user, property_address_factory):
    def create_listing(**kwargs):
        defaults = {
            "title": "Test Listing",
            "description": "Test Description",
            "price": "100.00",
            "price_type": "daily",
            "rooms": 1,
            "property_type": "apartment",
            "amenities": {},
            "is_active": True,
            "address": property_address_factory(owner=landlord_user),
            "owner": landlord_user,
        }
        defaults.update(kwargs)
        return Listing.objects.create(**defaults)
    return create_listing

@pytest.fixture
def booking_factory(db, tenant_user, listing_factory):
    def create_booking(**kwargs):
        defaults = {
            "listing": listing_factory(),
            "tenant": tenant_user,
            "status": "pending",
            "check_in": date.today() + timedelta(days=1),
            "check_out": date.today() + timedelta(days=2),
        }
        defaults.update(kwargs)
        return Booking.objects.create(**defaults)
    return create_booking

@pytest.fixture
def booking_confirmation_factory(db, booking_factory):
    def create_confirmation(**kwargs):
        defaults = {
            "booking": booking_factory(),
            "code": "123456",
            "created_at": timezone.now(),
            "expires_at": timezone.now() + timedelta(hours=24),
            "is_confirmed": False,
            "confirmed_at": None,
        }
        defaults.update(kwargs)
        return BookingConfirmation.objects.create(**defaults)
    return create_confirmation

@pytest.fixture
def review_factory(db, tenant_user, listing_factory, booking_factory):
    def create_review(**kwargs):
        defaults = {
            "tenant": tenant_user,
            "listing": listing_factory(),
            "booking": booking_factory(),
            "rating": 5,
            "comment": "",
        }
        defaults.update(kwargs)
        return Review.objects.create(**defaults)
    return create_review

@pytest.fixture
def address_claim_factory(db, tenant_user, property_address_factory):
    def create_claim(**kwargs):
        defaults = {
            "claimant": tenant_user,
            "address": property_address_factory(),
            "code": "ABC123",
            "is_verified": False,
            "created_at": timezone.now(),
            "expires_at": timezone.now() + timedelta(hours=24),
        }
        defaults.update(kwargs)
        return AddressClaim.objects.create(**defaults)
    return create_claim

