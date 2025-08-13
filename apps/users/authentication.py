from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import InvalidToken, AuthenticationFailed
from rest_framework_simplejwt.settings import api_settings


class CookieJWTAuthentication(JWTAuthentication):
    """
    Custom JWT authentication class that reads the token from the 'access' cookie
    instead of the Authorization header.
    """

    def authenticate(self, request):
        """
        Attempt to authenticate the request using JWT access token from cookies.

        Args:
            request: DRF Request

        Returns:
            (user, token) tuple if valid; otherwise None or raises error
        """
        raw_token = request.COOKIES.get("access")
        if not raw_token:
            return None

        try:
            validated_token = self.get_validated_token(raw_token)
        except InvalidToken:
            raise AuthenticationFailed("Invalid JWT access token in cookie.")

        return self.get_user(validated_token), validated_token