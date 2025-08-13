import pytest

@pytest.mark.django_db
def test_update_listing_rating_signal(mocker, review_factory):  # noqa: F811
    """Patch the function in signals module where it's used."""
    mock_update = mocker.patch("apps.reviews.signals.update_listing_rating")
    review = review_factory()
    mock_update.assert_called_once_with(review.listing)

