
from django.utils import timezone
from rest_framework import serializers

from apps.accounts.models import User, Role
from .models import DonorProfile, BloodGroup


class DonorUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "full_name", "email", "phone")
        read_only_fields = fields


class DonorProfileSerializer(serializers.ModelSerializer):
    user = DonorUserSerializer(read_only=True)

    age = serializers.IntegerField(read_only=True)
    total_donations = serializers.IntegerField(read_only=True, default=0)
    total_donated_ml = serializers.IntegerField(read_only=True, default=0)
    is_eligible = serializers.BooleanField(read_only=True)
    ineligible_reasons = serializers.ListField(read_only=True)
    next_eligible_date = serializers.DateField(read_only=True, allow_null=True)

    class Meta:
        model = DonorProfile
        fields = (
            "id",
            "user",
            "blood_group",
            "date_of_birth",
            "age",
            "total_donations",
            "total_donated_ml",
            "weight_kg",
            "city",
            "pincode",
            "last_donation_date",
            "is_available",
            "next_eligible_date",
            "is_eligible",
            "ineligible_reasons",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "user",
            "last_donation_date",
            "created_at",
            "updated_at",
            "age",
            "total_donations",
            "total_donated_ml",
            "next_eligible_date",
            "is_eligible",
            "ineligible_reasons",
        )

    def validate_date_of_birth(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError(
                "Date of birth cannot be in the future."
            )

        return value

    def validate_pincode(self, value):
        if not value.isdigit() or len(value) != 6:
            raise serializers.ValidationError(
                "Pincode must contain exactly 6 digits."
            )

        return value

    def validate(self, attrs):
        user = self.context["request"].user

        if user.role != Role.DONOR:
            raise serializers.ValidationError(
                "Only donor accounts can manage donor profiles."
            )

        return attrs
