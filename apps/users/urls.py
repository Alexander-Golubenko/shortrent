from django.urls import path
from apps.users.views import (
    RegisterUserView,
    ConfirmEmailView,
    UserProfileView,
    LogoutView,
    CookieTokenObtainPairView,
    CookieTokenRefreshView
)

urlpatterns = [
    path("register/", RegisterUserView.as_view(), name="register"),
    path("confirm-email/", ConfirmEmailView.as_view(), name="confirm-email"),
    path("profile/", UserProfileView.as_view(), name="user-profile"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("token/", CookieTokenObtainPairView.as_view(), name="cookie-token-obtain-pair"),
    path("token/refresh/", CookieTokenRefreshView.as_view(), name="cookie-token-refresh"),
]
