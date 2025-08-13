from django.urls import path
from apps.analytics.views import (
    SearchLogCreateView,
    PopularListingsView,
    PopularQueriesView,
)

#: URL patterns for analytics endpoints.
urlpatterns = [
    path("search-log/", SearchLogCreateView.as_view(), name="search-log"),
    path("popular-listings/", PopularListingsView.as_view(), name="popular-listings"),
    path("popular-queries/", PopularQueriesView.as_view(), name="popular-queries"),
]