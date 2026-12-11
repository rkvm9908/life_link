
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


def send_resend_email(to_email, subject, message):
    """Send an email using Resend's HTTPS API."""

    api_key = settings.RESEND_API_KEY

    if not api_key:
        raise RuntimeError("RESEND_API_KEY is not configured.")

    payload = {
        "from": settings.DEFAULT_FROM_EMAIL,
        "to": [to_email],
        "subject": subject,
        "text": message,
    }

    request = urllib.request.Request(
        url="https://api.resend.com/emails",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    with urllib.request.urlopen(request, timeout=10) as response:
        return json.loads(response.read().decode("utf-8"))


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
        serializer = PasswordResetRequestSerializer(data=request.data)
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
                f"Use this link to reset your password:\n{reset_url}\n\n"
                "If you did not request this, you can ignore this email."
            )

            try:
                send_resend_email(
                    to_email=user.email,
                    subject="LifeLink Password Reset",
                    message=message,
                )
            except (
                urllib.error.URLError,
                TimeoutError,
                OSError,
                RuntimeError,
                ValueError,
            ):
                logger.exception("LifeLink password reset email failed.")

        # Do not reveal whether the email address has an account.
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
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {"detail": "Password has been reset successfully."},
            status=status.HTTP_200_OK,
        )
