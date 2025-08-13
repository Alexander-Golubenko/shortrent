from rest_framework.pagination import CursorPagination


class ListingCursorPagination(CursorPagination):
    """
    Custom pagination for listing API endpoints.
    Orders listings by their creation date (most recent first).
    """
    ordering = "-created_at"
    page_size = 10