from apps.listings.models import Listing
from django.db.models import F

def increment_views_count(listing: Listing) -> None:
    """
    Atomically increment the views_count field of a listing.

    Args:
        listing (Listing): Listing instance whose views_count is increased.

    This is used to update popularity statistics each time a listing is viewed.
    Uses F-expression for thread-safety.
    """
    listing.views_count = F('views_count') + 1
    listing.save(update_fields=["views_count"])
    listing.refresh_from_db(fields=["views_count"])
