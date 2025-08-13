from django.db import models
from django.utils import timezone
from apps.users.models import CustomUser
from apps.listings.models import PropertyAddress

class AddressClaim(models.Model):
    """
    Temporary verification model to allow another user to confirm ownership
    of a previously registered address.
    """
    claimant = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name="address_claims")
    address = models.ForeignKey(PropertyAddress, on_delete=models.CASCADE, related_name="claims")
    code = models.CharField(max_length=10)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()

    def is_expired(self) -> bool:
        """
        Check if the claim code has expired.
        """
        return timezone.now() > self.expires_at

    def __str__(self) -> str:
        """
        String representation of the AddressClaim.
        """
        return f"Claim by {self.claimant.email} for {self.address}"

