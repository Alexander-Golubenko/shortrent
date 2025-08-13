from django_filters import rest_framework as filters
from apps.listings.models import Listing


class ListingFilter(filters.FilterSet):
    """
    Filtering options for listings:
    - Separate price ranges for daily/monthly rentals
    - City or region name (via address relationship)
    - Number of rooms
    - Property type
    """
    daily_price_min = filters.NumberFilter(method='filter_daily_price_min')
    daily_price_max = filters.NumberFilter(method='filter_daily_price_max')
    monthly_price_min = filters.NumberFilter(method='filter_monthly_price_min')
    monthly_price_max = filters.NumberFilter(method='filter_monthly_price_max')

    rooms_min = filters.NumberFilter(field_name="rooms", lookup_expr="gte")
    rooms_max = filters.NumberFilter(field_name="rooms", lookup_expr="lte")
    average_rating = filters.NumberFilter(field_name="average_rating", lookup_expr="exact")
    average_rating_min = filters.NumberFilter(field_name="average_rating", lookup_expr="gte")
    average_rating_max = filters.NumberFilter(field_name="average_rating", lookup_expr="lte")
    views_count_min = filters.NumberFilter(field_name="views_count", lookup_expr="gte")
    views_count_max = filters.NumberFilter(field_name="views_count", lookup_expr="lte")
    views_count = filters.NumberFilter(field_name="views_count", lookup_expr="exact")
    property_type = filters.CharFilter(field_name="property_type")
    city = filters.CharFilter(field_name="address__city__name", lookup_expr="icontains")
    region = filters.CharFilter(field_name="address__region__name", lookup_expr="icontains")

    class Meta:
        model = Listing
        fields = [
            'daily_price_min', 'daily_price_max',
            'monthly_price_min', 'monthly_price_max',
            'rooms_min', 'rooms_max', 'property_type',
            'city', 'region', 'views_count', 'average_rating',
            'average_rating_min', 'average_rating_max'
        ]

    def filter_daily_price_min(self, queryset, name, value):
        """Filter daily rentals with minimum price."""
        return queryset.filter(price_type='daily', price__gte=value)

    def filter_daily_price_max(self, queryset, name, value):
        """Filter daily rentals with maximum price."""
        return queryset.filter(price_type='daily', price__lte=value)

    def filter_monthly_price_min(self, queryset, name, value):
        """Filter monthly rentals with minimum price."""
        return queryset.filter(price_type='monthly', price__gte=value)

    def filter_monthly_price_max(self, queryset, name, value):
        """Filter monthly rentals with maximum price."""
        return queryset.filter(price_type='monthly', price__lte=value)
