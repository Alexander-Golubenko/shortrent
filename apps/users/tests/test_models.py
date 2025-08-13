import pytest
from apps.users.models import CustomUser

@pytest.mark.django_db
class TestCustomUser:
    def test_create_user(self):
        user = CustomUser.objects.create_user(email="user@example.com", password="pass")
        assert user.email == "user@example.com"
        assert user.check_password("pass")
        assert user.role == "tenant"

    def test_create_superuser(self):
        user = CustomUser.objects.create_superuser(email="admin@example.com", password="pass")
        assert user.is_superuser
        assert user.is_staff
        assert user.role == "admin"

    def test_str(self):
        user = CustomUser.objects.create_user(email="user2@example.com", password="pass")
        assert str(user) == "user2@example.com"
