def get_user_access_flags(user, owner=None):
    """
    Determine access flags based on the user and (optional) instance owner.

    Args:
        user (User): The current user from the request context.
        owner (User|None): The owner of the object being serialized.

    Returns:
        dict: A dictionary containing:
            - is_guest: True if the user is not authenticated
            - is_owner: True if the user is the owner of the object
            - is_admin: True if the user has role='admin'
    """
    is_guest = not user or not user.is_authenticated
    is_owner = owner and user and getattr(owner, "id", None) == getattr(user, "id", None)
    is_admin = user and user.is_authenticated and getattr(user, 'role', None) == 'admin'

    return {
        "is_guest": is_guest,
        "is_owner": is_owner,
        "is_admin": is_admin
    }
