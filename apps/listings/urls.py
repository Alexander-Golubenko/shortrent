from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.listings.views import (
    ListingViewSet,
    PropertyImageViewSet,
    PropertyAddressViewSet,
    FilterOptionsView
)

#: URL patterns for the listings app endpoints.
router = DefaultRouter()
router.register(r"listings", ListingViewSet, basename="listing")
router.register(r"images", PropertyImageViewSet, basename="property-image")
router.register(r"property-addresses", PropertyAddressViewSet, basename="property-address")

urlpatterns = [
    path("listings/filter-options/", FilterOptionsView.as_view(), name="filter-options"),
    path("", include(router.urls)),
]
