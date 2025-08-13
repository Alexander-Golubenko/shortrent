from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from apps.reviews.models import Review
from apps.reviews.utils import update_listing_rating

@receiver(post_save, sender=Review)
def update_rating_on_save(sender, instance, **kwargs):
    """
    Update listing rating after a review is saved.
    """
    update_listing_rating(instance.listing)

@receiver(post_delete, sender=Review)
def update_rating_on_delete(sender, instance, **kwargs):
    """
    Update listing rating after a review is deleted.
    """
    update_listing_rating(instance.listing)