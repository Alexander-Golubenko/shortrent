import pytest
from django.utils import timezone
from apps.analytics.models import SearchQueryLog

@pytest.mark.django_db
def test_search_query_log_str(tenant_user):  # noqa: F811
    """Ensure __str__ returns expected format."""
    log = SearchQueryLog.objects.create(
        user=tenant_user,
        query_text="test query",
        searched_at=timezone.now()
    )
    expected = f"{tenant_user.email} searched 'test query'"
    assert str(log) == expected
