from rest_framework import permissions

class IsAuthenticatedForAnalytics(permissions.BasePermission):
    """
    Allows access only to authenticated users for analytics endpoints.
    """
    def has_permission(self, request, view) -> bool:
        """
        Grant permission if user is authenticated.
        """
        return request.user and request.user.is_authenticated