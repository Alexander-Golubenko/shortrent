from django.db import models
from apps.users.models import CustomUser
from apps.reference.models import ZipCode, City, Region, Country, Street

class PropertyAddress(models.Model):
    """
    Address model uniquely identifies each property by full address chain.
    The apartment/house number is used for internal uniqueness but hidden from public.
    """
    country = models.ForeignKey(Country, on_delete=models.PROTECT)
    region = models.ForeignKey(Region, on_delete=models.PROTECT)
    city = models.ForeignKey(City, on_delete=models.PROTECT)
    street = models.ForeignKey(Street, on_delete=models.PROTECT)
    house_number = models.CharField(max_length=20)
    apartment_number = models.CharField(max_length=20, blank=True, null=True)
    in_apartment_building = models.BooleanField(
        default=True,
        help_text="Set to True if the property is in an apartment building (used to control apartment_number visibility)."
    )
    zipcode = models.ForeignKey(ZipCode, on_delete=models.PROTECT)
    owner = models.ForeignKey(
        CustomUser,
        on_delete=models.SET_NULL,
        null=True,
        related_name="owned_addresses"
    )  # First registered user

    class Meta:
        indexes = [
            models.Index(fields=["country", "region", "city", "street", "house_number", "apartment_number"])
        ]
        verbose_name_plural = "Property addresses"

    def __str__(self) -> str:
        address = f"{self.street}, {self.house_number}"
        if self.apartment_number:
            address += f"/{self.apartment_number}"
        return f"{address}, {self.city}, {self.region}, {self.country}"

class AddressAccess(models.Model):
    """
    Grants access to a specific property address for a user.
    Used when a user confirms address ownership without changing the original owner.
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE)
    address = models.ForeignKey(PropertyAddress, on_delete=models.CASCADE)
    granted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'address')
        verbose_name = 'Address Access'
        verbose_name_plural = 'Address Accesses'

    def __str__(self) -> str:
        return f"{self.user.email} access to {self.address}"

class Listing(models.Model):
    """
    Main real estate listing model.
    """
    PROPERTY_TYPE_CHOICES = [
        ("apartment", "Apartment"),
        ("house", "House"),
        ("room", "Room"),
        ("hostel", "Hostel"),
        ("studio", "Studio")
    ]

    PRICE_TYPE_CHOICES = [
        ("daily", "Per Day"),
        ("monthly", "Per Month")
    ]

    owner = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name="listings")  # Landlord
    address = models.ForeignKey(PropertyAddress, on_delete=models.PROTECT, related_name="property_listings")
    title = models.CharField(max_length=255)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    price_type = models.CharField(max_length=10, choices=PRICE_TYPE_CHOICES)
    rooms = models.PositiveSmallIntegerField()
    property_type = models.CharField(max_length=50, choices=PROPERTY_TYPE_CHOICES)
    amenities = models.JSONField(blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    average_rating = models.FloatField(default=0)
    reviews_count = models.PositiveIntegerField(default=0)
    views_count = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["-created_at", "-id"]

    def __str__(self) -> str:
        return f"{self.title} - {self.address.city}"

class PropertyImage(models.Model):
    """
    Multiple images per listing.
    """
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name="property_images")
    image = models.ImageField(upload_to="property_images/")
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"Image for {self.listing.title}"



