from django.contrib import admin
from apps.verification.models import AddressClaim

@admin.register(AddressClaim)
class AddressClaimAdmin(admin.ModelAdmin):
    list_display = ('id', 'claimant', 'address', 'is_verified', 'created_at', 'expires_at')
    list_filter = ('is_verified', 'created_at', 'expires_at')
    search_fields = (
        'claimant__email', 'address__city__name', 'address__street__name'
    )
    autocomplete_fields = ('claimant', 'address')
    readonly_fields = ('code', 'created_at', 'expires_at')
