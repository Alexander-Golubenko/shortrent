from rest_framework import serializers
from apps.verification.models import AddressClaim
from apps.listings.models import PropertyAddress


class AddressClaimSerializer(serializers.ModelSerializer):
    """
    Serializer for creating and viewing address claim requests.
    Only 'address' is required for creation. All other fields are read-only.
    """
    address = serializers.PrimaryKeyRelatedField(queryset=PropertyAddress.objects.all())

    class Meta:
        model = AddressClaim
        fields = [
            'id', 'claimant', 'address', 'code',
            'is_verified', 'created_at', 'expires_at'
        ]
        read_only_fields = [
            'id', 'claimant', 'code',
            'is_verified', 'created_at', 'expires_at'
        ]
