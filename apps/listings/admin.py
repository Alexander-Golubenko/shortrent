from django.contrib import admin
from django.utils.html import format_html

from apps.listings.models import Listing, PropertyImage, PropertyAddress, AddressAccess

@admin.register(Listing)
class ListingAdmin(admin.ModelAdmin):
    """
    Admin configuration for the Listing model.
    """
    list_display = (
        'id',
        'title',
        'property_type',
        'price',
        'price_type',
        'owner',
        'created_at',
        'views_count',
        'average_rating',
    )
    list_filter = ('property_type', 'price_type', 'created_at')
    search_fields = (
        'title',
        'description',
        'owner__email',
        'address__city__name',
        'address__region__name',
        'address__street__name',
    )
    readonly_fields = ('views_count', 'average_rating', 'reviews_count', 'created_at')
    date_hierarchy = 'created_at'
    ordering = ('-created_at',)
    autocomplete_fields = ('owner', 'address')

    def display_address(self, obj):
        """
        Return string representation of address for admin display.
        """
        return str(obj.address)
    display_address.short_description = "Address"

@admin.register(PropertyImage)
class PropertyImageAdmin(admin.ModelAdmin):
    """
    Admin configuration for the PropertyImage model.
    """
    list_display = ('id', 'listing', 'preview_image')
    search_fields = ('listing__title',)

    @admin.display(description='Preview')
    def preview_image(self, obj):
        """
        Return HTML preview for image in admin.
        """
        if obj.image:
            return format_html('<img src="{}" width="120" style="object-fit:cover;" />', obj.image.url)
        return 'No image'
    preview_image.short_description = "Preview"

@admin.register(PropertyAddress)
class PropertyAddressAdmin(admin.ModelAdmin):
    """
    Admin configuration for the PropertyAddress model.
    """
    list_display = (
        'id',
        'street',
        'house_number',
        'apartment_number',
        'city',
        'region',
        'country',
        'zipcode',
        'owner',
    )
    search_fields = (
        'street__name',
        'city__name',
        'region__name',
        'country__name',
        'zipcode__code',
    )
    list_filter = ('country', 'region', 'city')
    autocomplete_fields = ('owner',)

@admin.register(AddressAccess)
class AddressAccessAdmin(admin.ModelAdmin):
    """
    Admin configuration for the AddressAccess model.
    """
    list_display = ('user', 'address', 'granted_at')
    search_fields = ('user__email', 'address__city__name')
    autocomplete_fields = ('user', 'address')
    readonly_fields = ('granted_at',)
