import pytest
from rest_framework.test import APIClient
from django.urls import reverse
from apps.users.models import CustomUser
from rest_framework_simplejwt.tokens import RefreshToken
from unittest import mock

@pytest.mark.django_db
class TestUserAPI:
    def test_register_user(self):
        url = reverse("register")
        client = APIClient()
        data = {
            "email": "test1@example.com",
            "password": "s3cretpass",
            "first_name": "John",
            "last_name": "Doe"
        }
        response = client.post(url, data)
        assert response.status_code == 201
        assert CustomUser.objects.filter(email="test1@example.com").exists()

    def test_register_user_with_avatar(self, tmp_path):
        url = reverse("register")
        client = APIClient()
        avatar_path = tmp_path / "avatar.png"
        avatar_path.write_bytes(b"notarealimage")
        with avatar_path.open("rb") as img:
            data = {
                "email": "withavatar@example.com",
                "password": "s3cretpass",
                "first_name": "Jane",
                "last_name": "Smith",
                "avatar": img
            }
            response = client.post(url, data, format="multipart")
        assert response.status_code == 400

    def test_login_sets_cookies(self, user_factory):
        user = user_factory(email="loginuser@example.com", password="s3cretpass", is_email_confirmed=True)
        url = reverse("cookie-token-obtain-pair")
        client = APIClient()
        data = {"email": user.email, "password": "s3cretpass"}
        response = client.post(url, data)
        assert response.status_code == 200
        assert response.data.get("detail") == "Login successful. Tokens set in cookies."

    def test_profile_read_and_update(self, api_client, user_factory):
        user = user_factory(email="prof@example.com", password="s3cretpass", is_email_confirmed=True)
        api_client.force_authenticate(user=user)
        url = reverse("user-profile")
        # Read profile
        response = api_client.get(url)
        assert response.status_code == 200
        assert response.data["email"] == user.email
        # Update profile
        response = api_client.patch(url, {"first_name": "Updated"})
        assert response.status_code == 200
        user.refresh_from_db()
        assert user.first_name == "Updated"


@pytest.mark.django_db
class TestUserAPILogout:
    def test_logout_blacklist_token(self, api_client, user_factory, mocker):
        """
        Ensure logout endpoint blacklists refresh token properly.
        """
        user = user_factory(is_email_confirmed=True)
        refresh_token = str(RefreshToken.for_user(user))

        api_client.cookies["refresh"] = refresh_token
        url = reverse("logout")

        with mock.patch("rest_framework_simplejwt.tokens.RefreshToken.blacklist") as mock_blacklist:
            url = reverse("logout")
            api_client.force_authenticate(user=user)
            response = api_client.post(url)

        assert response.status_code in (200, 205)
        assert mock_blacklist.called