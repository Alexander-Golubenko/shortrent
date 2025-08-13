from rest_framework import permissions


class IsLandlordOrAdmin(permissions.BasePermission):
    """
    Permission that allows full access only to landlords and admins.
    """
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['landlord', 'admin']


class IsListingOwner(permissions.BasePermission):
    """
    Permission to allow only the owner of a listing to edit or delete it.
    """
    def has_object_permission(self, request, view, obj):
        return request.user.is_authenticated and obj.owner == request.user