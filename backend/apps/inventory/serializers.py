
from django.utils import timezone
from rest_framework import serializers

from apps.donors.models import DonorProfile
from .models import (
    BloodUnit,
    BloodUnitStatus,
    Donation,
    BloodComponent,
)


class BloodUnitSerializer(serializers.ModelSerializer):
    donor_name = serializers.CharField(
        source="donor.user.full_name",
        read_only=True,
        default=None,
    )

    class Meta:
        model = BloodUnit
        fields = (
            "id",
            "blood_group",
            "component",
            "volume_ml",
            "collected_on",
            "expires_on",
            "status",
            "donor",
            "donor_name",
            "created_by",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "status",
            "created_by",
            "created_at",
            "updated_at",
        )

    def validate(self, attrs):
        collected_on = attrs.get(
            "collected_on",
            timezone.localdate(),
        )
        expires_on = attrs.get("expires_on")
        if not attrs:
            raise serializers.ValidationError(
                "Provide a status to update."
            )
        if collected_on > timezone.localdate():
            raise serializers.ValidationError({
                "collected_on": "Collection date cannot be in the future."
            })

        if expires_on is None:
            from datetime import timedelta
            from .models import get_shelf_life

            component = attrs.get("component")

            if component:
                attrs["expires_on"] = (
                    collected_on
                    + timedelta(days=get_shelf_life(component))
                )

        elif expires_on <= collected_on:
            raise serializers.ValidationError({
                "expires_on": "Expiry must be after collection date."
            })

        donor = attrs.get("donor")

        if donor and "blood_group" in attrs:
            if donor.blood_group != attrs["blood_group"]:
                raise serializers.ValidationError({
                    "donor": "Blood group must match donor profile."
                })

        return attrs

    def create(self, validated_data):
        validated_data["created_by"] = self.context["request"].user
        return super().create(validated_data)


class BloodUnitStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = BloodUnit
        fields = ("status",)

    def validate_status(self, value):
        if value not in BloodUnitStatus.values:
            raise serializers.ValidationError("Invalid status.")
        return value


class DonationCreateSerializer(serializers.Serializer):
    donor = serializers.PrimaryKeyRelatedField(
        queryset=DonorProfile.objects.all(),
    )
    component = serializers.ChoiceField(
        choices=BloodComponent.choices,
    )
    volume_ml = serializers.IntegerField(min_value=1)
    donated_on = serializers.DateField(required=False)

    def validate_donated_on(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError(
                "Donation date cannot be in the future."
            )
        return value


class DonationSerializer(serializers.ModelSerializer):
    donor_name = serializers.CharField(
        source="donor.user.full_name",
        read_only=True,
    )
    blood_group = serializers.CharField(
        source="unit.blood_group",
        read_only=True,
    )
    component = serializers.CharField(
        source="unit.component",
        read_only=True,
    )
    volume_ml = serializers.IntegerField(
        source="unit.volume_ml",
        read_only=True,
    )

    class Meta:
        model = Donation
        fields = (
            "id",
            "donor",
            "donor_name",
            "unit",
            "blood_group",
            "component",
            "volume_ml",
            "donated_on",
            "created_at",
        )
        read_only_fields = fields
