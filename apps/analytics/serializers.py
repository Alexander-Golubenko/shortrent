from rest_framework import serializers
from apps.analytics.models import SearchQueryLog

class SearchQueryLogSerializer(serializers.ModelSerializer):
    """
    Serializer for user search query logging.
    """
    class Meta:
        model = SearchQueryLog
        fields = ['id', 'user', 'query_text', 'searched_at']
        read_only_fields = ['searched_at']
