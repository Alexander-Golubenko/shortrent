from django.contrib import admin
from apps.reference.models import Country, Region, City, Street, ZipCode, Amenity

@admin.register(Country)
class CountryAdmin(admin.ModelAdmin):
    """
    Admin configuration for Country model.
    """
    search_fields = ('name',)

@admin.register(Region)
class RegionAdmin(admin.ModelAdmin):
    """
    Admin configuration for Region model.
    """
    search_fields = ('name', 'country__name')
    autocomplete_fields = ('country',)

@admin.register(City)
class CityAdmin(admin.ModelAdmin):
    """
    Admin configuration for City model.
    """
    search_fields = ('name', 'region__name')
    autocomplete_fields = ('region',)

@admin.register(Street)
class StreetAdmin(admin.ModelAdmin):
    """
    Admin configuration for Street model.
    """
    search_fields = ('name', 'city__name')
    autocomplete_fields = ('city',)

@admin.register(ZipCode)
class ZipCodeAdmin(admin.ModelAdmin):
    """
    Admin configuration for ZipCode model.
    """
    search_fields = ('code', 'city__name')
    autocomplete_fields = ('city',)

@admin.register(Amenity)
class AmenityAdmin(admin.ModelAdmin):
    """
    Admin configuration for Amenity model.
    """
    search_fields = ('name',)