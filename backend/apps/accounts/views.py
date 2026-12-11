
import base64
import json
import logging
import urllib.error
import urllib.request

from django.conf import settings
from django.contrib.auth.tokens import default_token_generator
from django.utils.encoding import force_bytes

from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User
from .serializers import (
    RegisterSerializer,
    UserSerializer,
    PasswordResetRequestSerializer,
    PasswordResetConfirmSerializer,
)

logger = logging.getLogger(__name__)



def send_lifelink_email(to_email, subject, message):
    """Send email through the LifeLink Google Apps Script endpoint."""

    import json
    import logging
    import urllib.error
    import urllib.request

    logger = logging.getLogger(__name__)

    endpoint = settings.GAS_WEB_APP_URL.strip()
    secret = settings.GAS_SHARED_SECRET.strip()

    if not endpoint or not secret:
        raise RuntimeError(
            "Google Apps Script email settings are not configured."
        )

    payload = {
        "secret": secret,
        "to": to_email,
        "subject": subject,
        "text": message,
    }

    request = urllib.request.Request(
        url=endpoint,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "User-Agent": "LifeLink/1.0",
        },
        method="POST",
    )

    try:
        # urllib follows the Google Apps Script content redirect.
        with urllib.request.urlopen(request, timeout=20) as response:
            response_body = response.read().decode("utf-8")

        result = json.loads(response_body)

    except urllib.error.HTTPError as exc:
        error_body = exc.read().decode("utf-8", errors="replace")
        logger.error(
            "Google Apps Script HTTP error %s: %s",
            exc.code,
            error_body,
        )
        raise RuntimeError(
            f"Google Apps Script HTTP error: {exc.code}"
        ) from exc

    except urllib.error.URLError as exc:
        logger.exception("Google Apps Script connection failed.")
        raise RuntimeError(
            "Could not connect to Google Apps Script."
        ) from exc

    except (TimeoutError, OSError, ValueError) as exc:
        logger.exception("Google Apps Script email request failed.")
        raise RuntimeError(
            "Google Apps Script email request failed."
        ) from exc

    if not isinstance(result, dict) or not result.get("ok"):
        error_message = (
            result.get("error", "Unknown email service error.")
            if isinstance(result, dict)
            else "Invalid response from Google Apps Script."
        )

        logger.error("LifeLink email service rejected request: %s", error_message)
        raise RuntimeError(error_message)

    logger.info("LifeLink password reset email sent successfully.")
    return result

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(
            data=request.data
        )
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"].strip()

        user = User.objects.filter(
            email__iexact=email,
            is_active=True,
        ).first()

        if user:
            uid = base64.urlsafe_b64encode(
                force_bytes(user.pk)
            ).decode("utf-8")

            token = default_token_generator.make_token(user)

            reset_url = (
                f"{settings.FRONTEND_URL.rstrip('/')}"
                f"/reset-password?uid={uid}&token={token}"
            )

            message = (
                "We received a request to reset your LifeLink password.\n\n"
                "Use this link to reset your password:\n"
                f"{reset_url}\n\n"
                "If you did not request this, you can ignore this email."
            )

            try:
                result = send_lifelink_email(
                    to_email=user.email,
                    subject="LifeLink Password Reset",
                    message=message,
                )

                logger.info(
                    "Password reset email accepted by Resend. Email ID: %s",
                    result.get("id", "unknown"),
                )

            except (RuntimeError, OSError, ValueError) as error:
                logger.error(
                    "LifeLink password reset email failed: %s",
                    error,
                )

        # Never reveal whether an account exists for the submitted email.
        return Response(
            {
                "detail": (
                    "If an account exists for that email, "
                    "a password reset link has been sent."
                )
            },
            status=status.HTTP_200_OK,
        )


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(
            data=request.data
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {
                "detail": "Password has been reset successfully."
            },
            status=status.HTTP_200_OK,
        )
