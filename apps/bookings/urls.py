from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.bookings.views import (
    BookingViewSet,
    BookingHistoryViewSet,
    BookingCodeConfirmView,
    TenantBookingListView,
    LandlordBookingListView,
)

#: URL patterns for the bookings app endpoints.
router = DefaultRouter()
router.register(r'bookings', BookingViewSet, basename='booking')
router.register(r'booking-history', BookingHistoryViewSet, basename='booking-history')

urlpatterns = [
    path('bookings/tenant/', TenantBookingListView.as_view(), name='tenant-bookings'),
    path('bookings/landlord/', LandlordBookingListView.as_view(), name='landlord-bookings'),
    path('bookings/confirm/', BookingCodeConfirmView.as_view(), name='booking-confirm'),
    path('', include(router.urls)),
]