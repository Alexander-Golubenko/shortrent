from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.reference.views import (
    CountryViewSet, RegionViewSet, CityViewSet,
    StreetViewSet, ZipCodeViewSet, AmenityViewSet
)

router = DefaultRouter()
router.register(r"countries", CountryViewSet)
router.register(r"regions", RegionViewSet)
router.register(r"cities", CityViewSet)
router.register(r"streets", StreetViewSet)
router.register(r"zipcodes", ZipCodeViewSet)
router.register(r"amenities", AmenityViewSet)

urlpatterns = [
    path("", include(router.urls)),
]