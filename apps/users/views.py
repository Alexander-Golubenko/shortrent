from rest_framework import generics, permissions
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import get_user_model
from django.utils.crypto import get_random_string
from rest_framework_simplejwt.tokens import RefreshToken, TokenError
from rest_framework_simplejwt.views import TokenObtainPairView
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi

from apps.users.serializers import (
    UserRegistrationSerializer,
    UserProfileSerializer,
    CustomTokenObtainPairSerializer
)
from apps.users.emails import send_confirmation_email
from apps.users.cookie import COOKIE_SETTINGS

User = get_user_model()
email_confirmations = {}  # in-memory confirmation store


class CookieTokenObtainPairView(TokenObtainPairView):
    """
    Authenticates the user and sets JWT access and refresh tokens
    into HttpOnly cookies. Does not return tokens in the response body.
    """
    permission_classes = [AllowAny]
    serializer_class = CustomTokenObtainPairSerializer

    def post(self, request, *args, **kwargs) -> Response:
        """
        Handle login request and store tokens in HttpOnly cookies.

        Args:
            request: DRF Request object

        Returns:
            Response: Login success message with cookies set
        """
        response = super().post(request, *args, **kwargs)
        data = response.data

        access_token = data.get("access")
        refresh_token = data.get("refresh")

        if access_token and refresh_token:
            response.set_cookie("access", access_token, **COOKIE_SETTINGS["access"])
            response.set_cookie("refresh", refresh_token, **COOKIE_SETTINGS["refresh"])
            response.data = {"detail": "Login successful. Tokens set in cookies."}

        return response


class CookieTokenRefreshView(APIView):
    """
    Refreshes JWT access token using refresh token from cookie.
    Stores new access token back in HttpOnly cookie.
    """
    permission_classes = [AllowAny]

    @swagger_auto_schema(auto_schema=None)
    def post(self, request) -> Response:
        """
        Refresh the access token using refresh token from cookie.

        Returns:
            Response: New access token stored in cookie
        """
        refresh_token = request.COOKIES.get("refresh")
        if not refresh_token:
            return Response({"detail": "Refresh token missing."}, status=400)

        try:
            token = RefreshToken(refresh_token)
            new_access = str(token.access_token)
        except TokenError:
            return Response({"detail": "Invalid refresh token."}, status=400)

        response = Response({"detail": "Access token refreshed."}, status=200)
        response.set_cookie("access", new_access, **COOKIE_SETTINGS["access"])
        return response


class LogoutView(APIView):
    """
    Logs out the user by blacklisting the refresh token and deleting cookies.
    """
    permission_classes = [IsAuthenticated]

    @swagger_auto_schema(
        operation_summary="Logout user",
        operation_description="Blacklist refresh token and delete auth cookies.",
        responses={205: openapi.Response(description="Logout successful"),
                   400: openapi.Response(description="Missing or invalid token")}
    )
    def post(self, request) -> Response:
        """
        Handle logout by blacklisting refresh token and removing cookies.

        Returns:
            Response: Logout success or error
        """
        refresh_token = request.COOKIES.get("refresh")
        if not refresh_token:
            return Response({"detail": "Refresh token not found in cookies."}, status=400)

        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except TokenError:
            return Response({"detail": "Invalid token."}, status=400)

        response = Response({"detail": "Successfully logged out."}, status=205)
        response.delete_cookie("access")
        response.delete_cookie("refresh")
        return response


class RegisterUserView(generics.CreateAPIView):
    """
    Handles user registration. Sends email confirmation code.
    """
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]

    def perform_create(self, serializer) -> None:
        """
        Save user and send email confirmation code.
        """
        user = serializer.save()
        code = get_random_string(length=6, allowed_chars='0123456789')
        email_confirmations[user.email] = code
        send_confirmation_email(user.email, code)


class ConfirmEmailView(APIView):
    """
    Verifies email confirmation code sent during registration.
    """
    permission_classes = [AllowAny]

    @swagger_auto_schema(
        operation_summary="Confirm email code",
        operation_description="Verifies 6-digit code sent to user's email after registration.",
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            required=["email", "code"],
            properties={
                'email': openapi.Schema(type=openapi.TYPE_STRING, format='email'),
                'code': openapi.Schema(type=openapi.TYPE_STRING)
            }
        ),
        responses={200: openapi.Response(description="Email confirmed"),
                   400: openapi.Response(description="Invalid code"),
                   404: openapi.Response(description="User not found")}
    )
    def post(self, request) -> Response:
        """
        Verify email code and activate user's email.

        Returns:
            Response: Success or error
        """
        email = request.data.get("email")
        code = request.data.get("code")
        saved_code = email_confirmations.get(email)

        if saved_code and saved_code == code:
            try:
                user = User.objects.get(email=email)
                user.is_email_confirmed = True
                user.save(update_fields=["is_email_confirmed"])
                return Response({"detail": "Email confirmed."}, status=200)
            except User.DoesNotExist:
                return Response({"detail": "User not found."}, status=404)

        return Response({"detail": "Invalid or expired code."}, status=400)


class UserProfileView(generics.RetrieveUpdateAPIView):
    """
    Retrieve and update the authenticated user's profile data.
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserProfileSerializer

    def get_object(self) -> User:
        """
        Return current user object.
        """
        return self.request.user



