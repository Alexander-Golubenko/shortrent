from django.db.models.signals import pre_delete
from django.dispatch import receiver
from apps.users.models import CustomUser
from apps.listings.models import PropertyAddress, AddressAccess
import logging

logger = logging.getLogger(__name__)


@receiver(pre_delete, sender=CustomUser)
def handle_owner_deletion(sender, instance: CustomUser, **kwargs):
    """
    When a user is deleted, reassign ownership of their properties to an admin
    if other users are linked via AddressAccess. If no admin is found, leave owner as null.
    """
    addresses = PropertyAddress.objects.filter(owner=instance)

    for address in addresses:
        has_shared_users = AddressAccess.objects.filter(address=address).exclude(user=instance).exists()

        if has_shared_users:
            admin_user = CustomUser.objects.filter(role='admin').first()
            if admin_user:
                address.owner = admin_user
                address.save(update_fields=["owner"])
            else:
                # No admin found — leave owner as null (SET_NULL)
                logger.warning(f"No admin user found to assign as new owner for address ID {address.id}.")
        # else: if nobody else has access, address will be deleted via CASCADE or left with null owner
