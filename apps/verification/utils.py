from datetime import timedelta
from django.utils import timezone
from django.utils.crypto import get_random_string

from apps.verification.models import AddressClaim
from apps.listings.models import PropertyAddress
from apps.users.models import CustomUser

def generate_confirmation_code() -> str:
    """
    Generate a 6-digit numeric confirmation code.
    """
    return get_random_string(length=6, allowed_chars='0123456789')

def create_or_refresh_claim(address: PropertyAddress, requester: CustomUser) -> AddressClaim:
    """
    Create or update an AddressClaim for a user and property.
    """
    claim, _ = AddressClaim.objects.update_or_create(
        address=address,
        claimant=requester,
        defaults={
            'code': generate_confirmation_code(),
            'expires_at': timezone.now() + timedelta(hours=24),
        }
    )
    return claim

def is_code_valid(claim: AddressClaim, submitted_code: str) -> bool:
    """
    Check if submitted code is valid and not expired.
    """
    if timezone.now() > claim.expires_at:
        return False
    return claim.code == submitted_code
