from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager
from django.db import models

class CustomUserManager(BaseUserManager):
    """
    Custom user manager that uses email as the unique identifier.
    Automatically assigns role='admin' for superusers.
    """
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'admin')

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        return self.create_user(email, password, **extra_fields)

class CustomUser(AbstractBaseUser, PermissionsMixin):
    """
    Custom user model.
    Uses email as the username field.
    Role determines access level (tenant, landlord, admin).
    """
    ROLE_CHOICES = [
        ("tenant", "Tenant"),       # A user who can rent properties
        ("landlord", "Landlord"),   # A user who can list and manage properties
        ("admin", "Admin"),         # Full access administrator
    ]

    email = models.EmailField(unique=True)  # Primary identifier for login
    first_name = models.CharField(max_length=150)  # First name of the user
    last_name = models.CharField(max_length=150)  # Last name of the user
    phone_number = models.CharField(max_length=20, blank=True)  # Optional phone number
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)  # Optional profile image
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="tenant")  # Role assignment

    is_active = models.BooleanField(default=True)  # Account active flag
    is_staff = models.BooleanField(default=False)  # Admin site access
    date_joined = models.DateTimeField(auto_now_add=True)  # Registration timestamp
    is_email_confirmed = models.BooleanField(default=False)

    objects = CustomUserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    def __str__(self) -> str:
        return self.email


