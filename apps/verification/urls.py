from django.urls import path
from apps.verification.views import AddressClaimCreateView, AddressClaimConfirmView

urlpatterns = [
    path("create/", AddressClaimCreateView.as_view(), name="address-claim-create"),
    path("confirm/", AddressClaimConfirmView.as_view(), name="address-claim-confirm"),
]