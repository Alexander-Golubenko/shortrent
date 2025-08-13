from rest_framework import serializers
from apps.listings.models import Listing, PropertyAddress, PropertyImage
from apps.reviews.models import Review
from apps.users.serializers import PublicUserSerializer
from apps.users.utils import get_user_access_flags

class PropertyImageSerializer(serializers.ModelSerializer):
    """
    Serializer for property images.
    Includes ID, image file, upload time, and linked listing.
    """
    listing = serializers.PrimaryKeyRelatedField(queryset=Listing.objects.all())

    class Meta:
        model = PropertyImage
        fields = ['id', 'image', 'uploaded_at', 'listing']

class PropertyAddressSerializer(serializers.ModelSerializer):
    """
    Serializer for property address.
    Visibility of fields depends on user access flags.
    """

    class Meta:
        model = PropertyAddress
        fields = [
            'id', 'country', 'region', 'city', 'street',
            'house_number', 'apartment_number', 'in_apartment_building', 'zipcode', 'owner'
        ]
        read_only_fields = ['owner']

    def to_representation(self, instance) -> dict:
        data = super().to_representation(instance)
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        flags = get_user_access_flags(user, getattr(instance, 'owner', None))

        if not flags["is_admin"]:
            data.pop('in_apartment_building', None)
            data.pop('owner', None)
            if not flags["is_owner"]:
                data.pop('apartment_number', None)
            if flags["is_guest"]:
                data.pop('house_number', None)
                data.pop('zipcode', None)

        return data

    def validate(self, data: dict) -> dict:
        if "in_apartment_building" in data:
            in_apartment = data["in_apartment_building"]
        else:
            in_apartment = self.initial_data.get("in_apartment_building", False)
            data["in_apartment_building"] = in_apartment

        apt_number = (
            data.get("apartment_number") or
            self.initial_data.get("apartment_number")
        )

        if not in_apartment:
            data["apartment_number"] = None
        elif in_apartment and not str(apt_number).strip():
            raise serializers.ValidationError({
                "apartment_number": "Apartment number is required when 'in_apartment_building' is True."
            })
        else:
            data["apartment_number"] = str(apt_number).strip()

        return data

class ListingCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating a new listing. Accepts address as ID.
    Limits each user to a maximum of 2 listings per property.
    """
    address = serializers.PrimaryKeyRelatedField(queryset=PropertyAddress.objects.all())

    class Meta:
        model = Listing
        fields = [
            'id', 'address', 'title', 'description', 'price', 'price_type',
            'rooms', 'property_type', 'amenities', 'is_active'
        ]

    def validate(self, data: dict) -> dict:
        user = self.context['request'].user
        address = data.get("address")
        existing_count = Listing.objects.filter(owner=user, address=address).count()
        if existing_count >= 2:
            raise serializers.ValidationError(
                "You can only create up to 2 listings per property."
            )
        return data

class ListingSerializer(serializers.ModelSerializer):
    """
    Full serializer for listings. Used by admins.
    Includes nested address, all images, and public owner info.
    """
    owner = PublicUserSerializer(read_only=True)
    images = PropertyImageSerializer(many=True, read_only=True, source="property_images")
    address = PropertyAddressSerializer(read_only=True)

    class Meta:
        model = Listing
        fields = [
            'id', 'title', 'description', 'price', 'price_type', 'rooms',
            'property_type', 'amenities', 'is_active', 'created_at',
            'average_rating', 'reviews_count', 'views_count',
            'owner', 'images', 'address'
        ]
        read_only_fields = [
            'owner', 'average_rating', 'reviews_count',
            'views_count', 'created_at'
        ]

class SecureListingSerializer(ListingSerializer):
    """
    Same as ListingSerializer, but hides owner for non-admins.
    Used for landlords viewing their own listings.
    """
    def to_representation(self, instance) -> dict:
        data = super().to_representation(instance)
        request = self.context.get("request")
        user = getattr(request, "user", None)
        flags = get_user_access_flags(user, getattr(instance, "owner", None))

        if not flags["is_admin"]:
            data.pop("owner", None)

        return data

class ReviewPreviewSerializer(serializers.ModelSerializer):
    """
    Serializer for previewing a review inside listing preview.
    Includes basic fields: user, rating, text, created_at.
    """
    class Meta:
        model = Review
        fields = ["tenant", "rating", "comment", "created_at"]
        read_only_fields = fields

class UserListingPreviewSerializer(serializers.ModelSerializer):
    """
    Preview listing serializer for authenticated users.
    Includes all public fields, full description, full address, all images, and recent reviews.
    """
    images = PropertyImageSerializer(source="property_images", many=True)
    address = PropertyAddressSerializer()
    average_rating = serializers.FloatField(read_only=True)
    views_count = serializers.IntegerField(read_only=True)
    reviews_count = serializers.IntegerField(read_only=True)
    reviews = serializers.SerializerMethodField()

    class Meta:
        model = Listing
        fields = [
            "id", "title", "description", "images",
            "address", "amenities", "price", "price_type",
            "rooms", "property_type", "average_rating",
            "views_count", "reviews_count", "created_at", "reviews"
        ]

    def get_reviews(self, obj) -> list:
        recent_reviews = Review.objects.filter(listing=obj).order_by("-created_at")[:3]
        return ReviewPreviewSerializer(recent_reviews, many=True).data

class GuestListingPreviewSerializer(serializers.ModelSerializer):
    """
    Preview listing serializer for guests.
    Shows title, short description, first image, and country/region/city.
    """
    images = serializers.SerializerMethodField()
    address = serializers.SerializerMethodField()

    class Meta:
        model = Listing
        fields = ['id', 'title', 'description', 'images', 'address']

    def get_images(self, obj) -> dict:
        image = obj.property_images.order_by('id').first()
        return PropertyImageSerializer(image).data if image else None

    def get_address(self, obj) -> dict:
        addr = obj.address
        return {
            "country": addr.country.name,
            "region": addr.region.name,
            "city": addr.city.name,
        }

    def to_representation(self, instance) -> dict:
        data = super().to_representation(instance)
        data["description"] = instance.description[:33]
        return data






