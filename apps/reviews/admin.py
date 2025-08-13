from django.contrib import admin
from apps.reviews.models import Review

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('id', 'tenant', 'listing', 'rating', 'created_at')
    list_filter = ('rating', 'created_at')
    search_fields = ('tenant__email', 'listing__title')
    autocomplete_fields = ('tenant', 'listing', 'booking')
    readonly_fields = ('created_at',)
    ordering = ('-created_at',)
