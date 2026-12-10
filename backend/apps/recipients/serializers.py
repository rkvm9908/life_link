from rest_framework import serializers

from apps.accounts.models import Role
from .models import RecipientProfile


class RecipientProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(
        source="user.full_name",
        read_only=True,
    )
    email = serializers.EmailField(
        source="user.email",
        read_only=True,
    )
    phone = serializers.CharField(
        source="user.phone",
        read_only=True,
    )

    class Meta:
        model = RecipientProfile
        fields = (
            "id",
            "full_name",
            "email",
            "phone",
            "date_of_birth",
            "address",
            "city",
            "pincode",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "full_name",
            "email",
            "phone",
            "created_at",
            "updated_at",
        )

    def validate(self, attrs):
        if self.context["request"].user.role != Role.RECIPIENT:
            raise serializers.ValidationError(
                "Only recipient accounts can manage recipient profiles."
            )
        return attrs

    def validate_pincode(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Pincode is required.")
        return value