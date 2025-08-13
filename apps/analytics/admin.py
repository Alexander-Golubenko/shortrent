from django.contrib import admin
from apps.analytics.models import SearchQueryLog

@admin.register(SearchQueryLog)
class SearchQueryLogAdmin(admin.ModelAdmin):
    """
    Admin configuration for SearchQueryLog model in analytics.
    """
    list_display = ('user', 'query_text', 'searched_at')
    search_fields = ('user__email', 'query_text')
    list_filter = ('searched_at',)
    autocomplete_fields = ('user',)
    readonly_fields = ('searched_at',)