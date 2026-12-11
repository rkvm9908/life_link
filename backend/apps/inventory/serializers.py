
from datetime import timedelta

from django.utils import timezone
from rest_framework import serializers

from apps.donors.models import DonorProfile
from .models import (
    BloodUnit,
    BloodUnitStatus,
    Donation,
    BloodComponent,
    get_shelf_life,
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
        today = timezone.localdate()

        collected_on = attrs.get(
            "collected_on",
            self.instance.collected_on if self.instance else today,
        )

        expires_on = attrs.get(
            "expires_on",
            self.instance.expires_on if self.instance else None,
        )

        component = attrs.get(
            "component",
            self.instance.component if self.instance else None,
        )

        if collected_on > today:
            raise serializers.ValidationError({
                "collected_on": "Collection date cannot be in the future."
            })

        if expires_on is None and component:
            expires_on = collected_on + timedelta(
                days=get_shelf_life(component)
            )
            attrs["expires_on"] = expires_on

        if expires_on and expires_on <= collected_on:
            raise serializers.ValidationError({
                "expires_on": "Expiry must be after collection date."
            })

        donor = attrs.get(
            "donor",
            self.instance.donor if self.instance else None,
        )

        blood_group = attrs.get(
            "blood_group",
            self.instance.blood_group if self.instance else None,
        )

        if donor and blood_group and donor.blood_group != blood_group:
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
        unit = self.instance
        today = timezone.localdate()

        terminal_statuses = {
            BloodUnitStatus.USED,
            BloodUnitStatus.EXPIRED,
            BloodUnitStatus.DISCARDED,
        }

        if unit.status in terminal_statuses:
            raise serializers.ValidationError(
                "This blood unit has a final status and cannot be changed."
            )

        if value == unit.status:
            return value

        if value in (
            BloodUnitStatus.RESERVED,
            BloodUnitStatus.USED,
        ) and unit.expires_on < today:
            raise serializers.ValidationError(
                "Expired blood units cannot be reserved or used."
            )

        if (
            value == BloodUnitStatus.EXPIRED
            and unit.expires_on >= today
        ):
            raise serializers.ValidationError(
                "A blood unit cannot be marked expired before its expiry date."
            )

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
