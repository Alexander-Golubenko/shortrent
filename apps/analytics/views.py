from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Count
from django.utils import timezone
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi

from apps.analytics.models import SearchQueryLog
from apps.analytics.serializers import SearchQueryLogSerializer
from apps.listings.models import Listing
from apps.listings.serializers import ListingSerializer
from apps.analytics.permissions import IsAuthenticatedForAnalytics

class SearchLogCreateView(generics.CreateAPIView):
    """
    Stores a search query made by the authenticated user.
    Used for building analytics on popular queries.
    """
    queryset = SearchQueryLog.objects.all()
    serializer_class = SearchQueryLogSerializer
    permission_classes = [IsAuthenticatedForAnalytics]

    @swagger_auto_schema(
        operation_summary="Log search query",
        operation_description="Stores a text-based search query made by an authenticated user.",
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            required=["query_text"],
            properties={
                'query_text': openapi.Schema(type=openapi.TYPE_STRING)
            }
        ),
        responses={201: openapi.Response(description="Search query stored")}
    )
    def post(self, request, *args, **kwargs) -> Response:
        """
        Save the user's search query in analytics.
        """
        user = request.user if request.user.is_authenticated else None
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=user, searched_at=timezone.now())
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class PopularListingsView(generics.ListAPIView):
    """
    Returns top 10 listings ordered by views_count.
    Only accessible to authenticated users.
    """
    serializer_class = ListingSerializer
    permission_classes = [IsAuthenticatedForAnalytics]

    @swagger_auto_schema(
        operation_summary="Get popular listings",
        operation_description="Returns a list of top 10 listings with the highest number of views.",
        responses={200: openapi.Response(description="List of top listings")}
    )
    def get(self, request, *args, **kwargs) -> Response:
        """
        Get the most viewed listings (top 10).
        """
        queryset = Listing.objects.order_by("-views_count")[:10]
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class PopularQueriesView(APIView):
    """
    Returns top 10 most frequent search queries.
    Based on SearchQueryLog entries.
    """
    permission_classes = [IsAuthenticatedForAnalytics]

    @swagger_auto_schema(
        operation_summary="Get popular search queries",
        operation_description="Returns a list of the most commonly entered search queries by users.",
        responses={200: openapi.Response(description="List of top search queries")}
    )
    def get(self, request) -> Response:
        """
        Get the most common search queries (top 10).
        """
        top_queries = (
            SearchQueryLog.objects
            .values("query_text")
            .annotate(count=Count("query_text"))
            .order_by("-count")[:10]
        )
        return Response(top_queries, status=status.HTTP_200_OK)