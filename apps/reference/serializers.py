from rest_framework import serializers
from apps.reference.models import Country, Region, City, Street, ZipCode, Amenity

class CountrySerializer(serializers.ModelSerializer):
    """
    Serializer for Country model.
    """
    class Meta:
        model = Country
        fields = ['id', 'name']

class RegionSerializer(serializers.ModelSerializer):
    """
    Serializer for Region model.
    """
    class Meta:
        model = Region
        fields = ['id', 'name', 'country']

class CitySerializer(serializers.ModelSerializer):
    """
    Serializer for City model.
    """
    class Meta:
        model = City
        fields = ['id', 'name', 'region']

class StreetSerializer(serializers.ModelSerializer):
    """
    Serializer for Street model.
    """
    class Meta:
        model = Street
        fields = ['id', 'name', 'city']

class ZipCodeSerializer(serializers.ModelSerializer):
    """
    Serializer for ZipCode model.
    """
    class Meta:
        model = ZipCode
        fields = ['id', 'code', 'city']

class AmenitySerializer(serializers.ModelSerializer):
    """
    Serializer for Amenity model.
    """
    class Meta:
        model = Amenity
        fields = ['id', 'name']

