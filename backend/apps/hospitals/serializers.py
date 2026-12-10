
from rest_framework import serializers

from .models import Hospital


class HospitalSerializer(serializers.ModelSerializer):
    created_by = serializers.IntegerField(
        source="created_by_id",
        read_only=True,
    )

    class Meta:
        model = Hospital
        fields = [
            "id",
            "name",
            "address",
            "city",
            "pincode",
            "contact_person",
            "phone",
            "email",
            "is_active",
            "created_by",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "created_by",
            "created_at",
            "updated_at",
        ]

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Hospital name is required.")
        return value

    def validate_city(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("City is required.")
        return value

    def validate_pincode(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Pincode is required.")
        return value

    def validate_phone(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Phone number is required.")
        return value


class HospitalDirectorySerializer(serializers.ModelSerializer):
    """Expose only the fields needed to select a hospital."""

    class Meta:
        model = Hospital
        fields = ["id", "name", "city"]
        read_only_fields = fields
