import pytest
from apps.users.serializers import UserRegistrationSerializer

@pytest.mark.django_db
def test_user_registration_serializer_valid():
    data = {
        "email": "ser@example.com",
        "password": "abc123456",
        "first_name": "T",
        "last_name": "Y"
    }
    serializer = UserRegistrationSerializer(data=data)
    assert serializer.is_valid(), serializer.errors
    user = serializer.save()
    assert user.email == data["email"]

@pytest.mark.django_db
def test_user_registration_serializer_invalid_email():
    data = {
        "email": "bademail",
        "password": "abc123456"
    }
    serializer = UserRegistrationSerializer(data=data)
    assert not serializer.is_valid()
