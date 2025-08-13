
def calculate_average_rating(reviews_queryset) -> tuple[float, int]:
    """
    Calculate average rating and count from reviews queryset.
    """
    count = reviews_queryset.count()
    if count == 0:
        return 0, 0
    total = sum([r.rating for r in reviews_queryset])
    return round(total / count, 2), count

def update_listing_rating(listing) -> None:
    """
    Update cached average_rating and reviews_count for listing.
    """
    reviews = listing.reviews.all()
    avg, count = calculate_average_rating(reviews)
    listing.average_rating = avg
    listing.reviews_count = count
    listing.save(update_fields=["average_rating", "reviews_count"])