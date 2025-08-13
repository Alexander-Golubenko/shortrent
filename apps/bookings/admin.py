from django.contrib import admin
from apps.bookings.models import Booking, BookingHistory, BookingConfirmation

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    """
    Admin configuration for Booking model.
    """
    list_display = ('id', 'tenant', 'listing', 'status', 'check_in', 'check_out', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('tenant__email', 'listing__title')
    autocomplete_fields = ('tenant', 'listing')
    date_hierarchy = 'created_at'
    ordering = ('-created_at',)

@admin.register(BookingHistory)
class BookingHistoryAdmin(admin.ModelAdmin):
    """
    Admin configuration for BookingHistory model.
    """
    list_display = ('booking', 'old_status', 'new_status', 'changed_by', 'changed_at')
    search_fields = ('booking__tenant__email', 'changed_by__email')
    autocomplete_fields = ('booking', 'changed_by')
    readonly_fields = ('changed_at',)

@admin.register(BookingConfirmation)
class BookingConfirmationAdmin(admin.ModelAdmin):
    """
    Admin configuration for BookingConfirmation model.
    """
    list_display = (
        'booking', 'tenant', 'listing', 'code', 'is_confirmed',
        'created_at', 'expires_at', 'confirmed_at'
    )
    search_fields = (
        'booking__tenant__email',
        'booking__listing__title',
        'code'
    )
    list_filter = ('is_confirmed', 'created_at', 'expires_at')
    autocomplete_fields = ('booking',)
    readonly_fields = ('tenant', 'listing', 'created_at', 'expires_at', 'confirmed_at')

    def tenant(self, obj):
        """
        Return tenant email for this booking.
        """
        return obj.booking.tenant.email
    tenant.short_description = "Tenant"

    def listing(self, obj):
        """
        Return string representation of the listing for this booking.
        """
        return str(obj.booking.listing)
    listing.short_description = "Listing"
