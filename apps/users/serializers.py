from rest_framework import serializers
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework.exceptions import AuthenticationFailed

User = get_user_model()

class UserRegistrationSerializer(serializers.ModelSerializer):
    """
    Serializer for user registration.
    Password is write-only. Avatar is optional.
    """
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = [
            'email', 'first_name', 'last_name',
            'phone_number', 'avatar', 'password', 'role'
        ]

    def create(self, validated_data) -> User:
        user = User.objects.create_user(
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone_number=validated_data.get('phone_number', ''),
            avatar=validated_data.get('avatar', None),
            role=validated_data.get('role', 'tenant')
        )
        return user

class UserProfileSerializer(serializers.ModelSerializer):
    """
    Serializer for user profile data.
    Used for reading/updating own data (excluding password).
    """
    class Meta:
        model = User
        fields = [
            'email', 'first_name', 'last_name',
            'phone_number', 'avatar', 'role'
        ]
        read_only_fields = ['email', 'role']

class PublicUserSerializer(serializers.ModelSerializer):
    """
    Public serializer for minimal user info (used in listings, etc.).
    """
    class Meta:
        model = User
        fields = ['id', 'first_name', 'last_name', 'avatar']

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Custom token serializer with email confirmation validation.
    """
    def validate(self, attrs) -> dict:
        data = super().validate(attrs)
        if not self.user.is_email_confirmed:
            raise AuthenticationFailed("Email not confirmed.")
        return data
