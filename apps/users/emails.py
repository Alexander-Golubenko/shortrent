from django.core.mail import send_mail
from django.conf import settings
import logging

logger = logging.getLogger(__name__)

def send_email(subject: str, message: str, recipient_list: list[str]) -> None:
    """
    Universal function to send email with logging and error handling.
    """
    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=recipient_list,
            fail_silently=False,
        )
    except Exception as e:
        logger.error(f"Failed to send email to {recipient_list}: {e}")


def send_confirmation_email(email: str, code: str) -> None:
    """
    Sends a confirmation code to the user's email address.
    """
    subject = "Confirm your registration"
    message = f"Thank you for registering. Your confirmation code is: {code}"
    send_email(subject, message, [email])


def send_booking_created_email(owner_email: str, tenant_email: str, listing_title: str, check_in, check_out) -> None:
    """
    Sends email notification to listing owner about a new booking request.
    """
    subject = f"New booking request for your listing '{listing_title}'"
    message = (
        f"User {tenant_email} has requested a booking from {check_in} to {check_out} "
        f"for your listing '{listing_title}'. Please review the booking."
    )
    send_email(subject, message, [owner_email])


def send_booking_accepted_email(tenant_email: str, listing_title: str, code: str) -> None:
    """
    Sends email to tenant with booking acceptance and confirmation code.
    """
    subject = f"Booking accepted for listing '{listing_title}'"
    message = (
        f"Your booking request for '{listing_title}' has been accepted. "
        f"Please confirm your booking with the following code: {code}. "
        f"The code is valid for 24 hours."
    )
    send_email(subject, message, [tenant_email])


def send_booking_rejected_email(tenant_email: str, listing_title: str) -> None:
    """
    Sends email to tenant notifying that booking request was declined.
    """
    subject = f"Booking request declined for listing '{listing_title}'"
    message = (
        f"Unfortunately, your booking request for '{listing_title}' has been declined by the owner."
    )
    send_email(subject, message, [tenant_email])


def send_booking_cancelled_email(owner_email: str, listing_title: str) -> None:
    """
    Sends email to listing owner notifying that tenant cancelled the booking.
    """
    subject = f"Booking cancelled for your listing '{listing_title}'"
    message = (
        f"The booking for your listing '{listing_title}' has been cancelled by the tenant."
    )
    send_email(subject, message, [owner_email])


def send_address_claim_email(owner_email: str, tenant_email: str, address_str: str, code: str) -> None:
    """
    Sends email to the address owner with confirmation code for address claim.
    """
    subject = "Address claim confirmation code"
    message = (
        f"User {tenant_email} is trying to claim the address '{address_str}'. "
        f"Please provide this confirmation code to them: {code}."
    )
    send_email(subject, message, [owner_email])


def send_address_claim_confirmed_email(tenant_email: str, address_str: str) -> None:
    """
    Sends email to tenant confirming address claim was successful.
    """
    subject = "Address claim confirmed"
    message = f"Your claim for address '{address_str}' has been successfully confirmed."
    send_email(subject, message, [tenant_email])
