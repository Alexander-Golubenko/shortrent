from django.conf import settings
"""
Cookie settings for JWT token storage in HttpOnly cookies.
Use in CookieTokenObtainPairView, CookieTokenRefreshView, and LogoutView.
"""

COOKIE_SETTINGS = {
    "access": {
        "httponly": True,
        "samesite": settings.COOKIE_SAMESITE, #'Lax',
        "secure": settings.SESSION_COOKIE_SECURE, #False,  # TODO: set to True in production (HTTPS)
        "path": "/",
        "max_age": 60 * 60 * 24  # 1 day
    },
    "refresh": {
        "httponly": True,
        "samesite": 'Lax',
        "secure": False,
        "path": "/",
        "max_age": 60 * 60 * 24 * 7  # 7 days
    }
}