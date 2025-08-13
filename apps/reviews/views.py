from rest_framework import viewsets, permissions
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi

from apps.reviews.models import Review
from apps.reviews.serializers import ReviewSerializer
from apps.reviews.permissions import IsReviewAuthorOrReadOnly

class ReviewViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing reviews.
    Only tenants can post reviews for listings they booked.
    Updates to listing rating are handled automatically by signals.
    """
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsReviewAuthorOrReadOnly]

    @swagger_auto_schema(
        operation_summary="Create a review",
        operation_description="Allows a tenant to create a review for a completed booking. Only one review per booking is allowed.",
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            required=["listing", "booking", "rating"],
            properties={
                'listing': openapi.Schema(type=openapi.TYPE_INTEGER),
                'booking': openapi.Schema(type=openapi.TYPE_INTEGER),
                'rating': openapi.Schema(type=openapi.TYPE_INTEGER, minimum=1, maximum=5),
                'comment': openapi.Schema(type=openapi.TYPE_STRING, description="Optional text comment")
            }
        ),
        responses={
            201: openapi.Response(description="Review created"),
            400: openapi.Response(description="Validation error")
        }
    )
    def create(self, request, *args, **kwargs):
        """
        Create a new review. Rating updates are handled via post_save signal.
        """
        return super().create(request, *args, **kwargs)

    @swagger_auto_schema(
        operation_summary="Delete a review",
        operation_description="Allows the review author to delete their review. Updates listing rating cache.",
        responses={
            204: openapi.Response(description="Review deleted"),
            403: openapi.Response(description="Forbidden: only author can delete")
        }
    )
    def destroy(self, request, *args, **kwargs):
        """
        Delete a review. Listing rating cache updated via post_delete signal.
        """
        instance = self.get_object()
        response = super().destroy(request, *args, **kwargs)
        return response

    def get_queryset(self):
        """
        Optionally filter reviews by listing ID using query parameter: ?listing=<id>
        """
        queryset = super().get_queryset()
        listing_id = self.request.query_params.get("listing")
        if listing_id:
            queryset = queryset.filter(listing__id=listing_id)
        return queryset


