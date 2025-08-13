from rest_framework.viewsets import ReadOnlyModelViewSet
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi

from apps.reference.models import Country, Region, City, Street, ZipCode, Amenity
from apps.reference.serializers import (
    CountrySerializer, RegionSerializer, CitySerializer,
    StreetSerializer, ZipCodeSerializer, AmenitySerializer,
)

class CountryViewSet(ReadOnlyModelViewSet):
    """
    Returns list of countries.
    """
    queryset = Country.objects.all()
    serializer_class = CountrySerializer

    @swagger_auto_schema(operation_summary="List all countries")
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

class RegionViewSet(ReadOnlyModelViewSet):
    """
    Returns list of regions, optionally filtered by country.
    """
    queryset = Region.objects.all()
    serializer_class = RegionSerializer

    @swagger_auto_schema(
        operation_summary="List regions",
        manual_parameters=[
            openapi.Parameter('country', openapi.IN_QUERY, type=openapi.TYPE_INTEGER, description="Country ID"),
        ]
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

class CityViewSet(ReadOnlyModelViewSet):
    """
    Returns list of cities, optionally filtered by region.
    """
    queryset = City.objects.all()
    serializer_class = CitySerializer

    @swagger_auto_schema(
        operation_summary="List cities",
        manual_parameters=[
            openapi.Parameter('region', openapi.IN_QUERY, type=openapi.TYPE_INTEGER, description="Region ID"),
        ]
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

class StreetViewSet(ReadOnlyModelViewSet):
    """
    Returns list of streets, optionally filtered by city.
    """
    queryset = Street.objects.all()
    serializer_class = StreetSerializer

    @swagger_auto_schema(
        operation_summary="List streets",
        manual_parameters=[
            openapi.Parameter('city', openapi.IN_QUERY, type=openapi.TYPE_INTEGER, description="City ID"),
        ]
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

class ZipCodeViewSet(ReadOnlyModelViewSet):
    """
    Returns list of zip codes, optionally filtered by city.
    """
    queryset = ZipCode.objects.all()
    serializer_class = ZipCodeSerializer

    @swagger_auto_schema(
        operation_summary="List zip codes",
        manual_parameters=[
            openapi.Parameter('city', openapi.IN_QUERY, type=openapi.TYPE_INTEGER, description="City ID"),
        ]
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

class AmenityViewSet(ReadOnlyModelViewSet):
    """
    Returns list of available amenities.
    """
    queryset = Amenity.objects.all()
    serializer_class = AmenitySerializer

    @swagger_auto_schema(operation_summary="List all amenities")
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)
