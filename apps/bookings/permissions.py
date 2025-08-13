from rest_framework import permissions

class IsAuthenticatedAndNotOwner(permissions.BasePermission):
    """
    Allow booking if the user is authenticated and NOT the owner of the listing.
    Prevents booking own listings regardless of role.
    """
    def has_permission(self, request, view) -> bool:
        return request.user and request.user.is_authenticated

    def has_object_permission(self, request, view, obj) -> bool:
        return obj.listing.owner != request.user

class IsTenantOrOwner(permissions.BasePermission):
    """
    Allow access to booking tenant or listing owner (landlord).
    """
    def has_object_permission(self, request, view, obj) -> bool:
        return (
            obj.tenant == request.user or
            obj.listing.owner == request.user
        )

class IsBookingOwner(permissions.BasePermission):
    """
    Allows access only to the tenant who created the booking.
    """
    def has_object_permission(self, request, view, obj) -> bool:
        return obj.tenant == request.user

class IsLandlordOfListing(permissions.BasePermission):
    """
    Allows access to the landlord who owns the listing being booked.
    """
    def has_object_permission(self, request, view, obj) -> bool:
        return obj.listing.owner == request.user

