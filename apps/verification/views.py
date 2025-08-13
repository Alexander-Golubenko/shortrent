from rest_framework import views, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi

from apps.verification.serializers import AddressClaimSerializer
from apps.verification.utils import create_or_refresh_claim, is_code_valid
from apps.users.emails import send_address_claim_email
from apps.listings.models import AddressAccess


class AddressClaimCreateView(views.APIView):
    """
    API view for initiating an address claim.
    Sends a verification code to the current owner of the address.
    """
    permission_classes = [IsAuthenticated]

    @swagger_auto_schema(
        operation_summary="Request address claim",
        operation_description="Creates or refreshes an address claim. Sends a confirmation code to the current address owner.",
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            required=["address"],
            properties={
                'address': openapi.Schema(type=openapi.TYPE_INTEGER, description="ID of the address to claim")
            }
        ),
        responses={
            201: openapi.Response(description="Confirmation code sent to current address owner."),
            400: openapi.Response(description="Validation failed")
        }
    )
    def post(self, request) -> Response:
        """
        Handle POST request to create or refresh an address claim.

        Args:
            request (Request): Incoming request with address ID.

        Returns:
            Response: Confirmation that email has been sent.
        """
        serializer = AddressClaimSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        address = serializer.validated_data["address"]

        claim = create_or_refresh_claim(address, request.user)
        send_address_claim_email(
            owner_email=claim.address.owner.email,
            tenant_email=request.user.email,
            address_str=str(claim.address),
            code=claim.code
        )

        return Response({"detail": "Confirmation code sent to current address owner."}, status=status.HTTP_201_CREATED)


class AddressClaimConfirmView(views.APIView):
    """
    API view for confirming an address claim with a verification code.
    If valid, grants access and upgrades tenant to landlord.
    """
    permission_classes = [IsAuthenticated]

    @swagger_auto_schema(
        operation_summary="Confirm address claim",
        operation_description="Verifies the address claim by matching the submitted code. If valid, grants access to the address.",
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            required=["address", "code"],
            properties={
                'address': openapi.Schema(type=openapi.TYPE_INTEGER, description="ID of the claimed address"),
                'code': openapi.Schema(type=openapi.TYPE_STRING, description="Verification code received by the current owner")
            }
        ),
        responses={
            200: openapi.Response(description="Address access granted."),
            400: openapi.Response(description="Invalid or expired code."),
            404: openapi.Response(description="No active claim found.")
        }
    )
    def post(self, request) -> Response:
        """
        Handle POST request to confirm address ownership.

        Args:
            request (Request): Incoming request with address ID and code.

        Returns:
            Response: Confirmation of access or error.
        """
        serializer = AddressClaimSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        address = serializer.validated_data["address"]
        claim = address.claims.filter(claimant=request.user).first()

        if not claim:
            return Response({"detail": "No active claim found."}, status=status.HTTP_404_NOT_FOUND)

        code = request.data.get("code")
        if not code or not is_code_valid(claim, code):
            return Response({"detail": "Invalid or expired code."}, status=status.HTTP_400_BAD_REQUEST)

        # Grant access without changing owner
        AddressAccess.objects.get_or_create(user=request.user, address=address)
        claim.is_verified = True
        claim.save(update_fields=["is_verified"])

        if request.user.role == "tenant":
            request.user.role = "landlord"
            request.user.save(update_fields=["role"])

        return Response({"detail": "Address access granted."}, status=status.HTTP_200_OK)


