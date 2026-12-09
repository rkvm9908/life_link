from django.utils import timezone
from rest_framework import serializers

from apps.donors.models import BloodGroup
from apps.hospitals.models import Hospital
from apps.inventory.models import BloodComponent

from .models import (
    BloodRequest,
    BloodRequestAllocation,
    BloodRequestEvent,
    BloodRequestUrgency,
)


class BloodRequestAllocationSerializer(serializers.ModelSerializer):
    blood_group = serializers.CharField(
        source="blood_unit.blood_group",
        read_only=True,
    )
    component = serializers.CharField(
        source="blood_unit.component",
        read_only=True,
    )
    expires_on = serializers.DateField(
        source="blood_unit.expires_on",
        read_only=True,
    )

    class Meta:
        model = BloodRequestAllocation
        fields = (
            "id",
            "blood_unit",
            "blood_group",
            "component",
            "allocated_volume_ml",
            "expires_on",
            "created_at",
        )
        read_only_fields = fields


class BloodRequestEventSerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(
        source="actor.full_name",
        read_only=True,
        default=None,
    )

    class Meta:
        model = BloodRequestEvent
        fields = (
            "id",
            "actor",
            "actor_name",
            "action",
            "note",
            "created_at",
        )
        read_only_fields = fields


class BloodRequestSerializer(serializers.ModelSerializer):
    hospital = serializers.PrimaryKeyRelatedField(
        queryset=Hospital.objects.filter(is_active=True),
    )
    hospital_name = serializers.CharField(
        source="hospital.name",
        read_only=True,
    )
    requested_by = serializers.IntegerField(
        source="requested_by_id",
        read_only=True,
    )
    requested_by_name = serializers.CharField(
        source="requested_by.full_name",
        read_only=True,
    )
    reviewed_by = serializers.IntegerField(
        source="reviewed_by_id",
        read_only=True,
    )
    allocations = BloodRequestAllocationSerializer(
        many=True,
        read_only=True,
    )
    events = BloodRequestEventSerializer(
        many=True,
        read_only=True,
    )

    requested_volume_ml = serializers.IntegerField(min_value=1)

    class Meta:
        model = BloodRequest
        fields = (
            "id",
            "requested_by",
            "requested_by_name",
            "hospital",
            "hospital_name",
            "blood_group",
            "component",
            "requested_volume_ml",
            "fulfilled_volume_ml",
            "urgency",
            "required_by",
            "status",
            "reason",
            "rejection_reason",
            "reviewed_by",
            "reviewed_at",
            "fulfilled_at",
            "allocations",
            "events",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "requested_by",
            "requested_by_name",
            "fulfilled_volume_ml",
            "status",
            "rejection_reason",
            "reviewed_by",
            "reviewed_at",
            "fulfilled_at",
            "allocations",
            "events",
            "created_at",
            "updated_at",
        )

    def validate_blood_group(self, value):
        if value not in BloodGroup.values:
            raise serializers.ValidationError(
                "Select a valid blood group."
            )
        return value

    def validate_component(self, value):
        if value not in BloodComponent.values:
            raise serializers.ValidationError(
                "Select a valid blood component."
            )
        return value

    def validate_urgency(self, value):
        if value not in BloodRequestUrgency.values:
            raise serializers.ValidationError(
                "Select a valid urgency."
            )
        return value

    def validate_required_by(self, value):
        if value < timezone.localdate():
            raise serializers.ValidationError(
                "Required date cannot be in the past."
            )
        return value

    def validate(self, attrs):
        if self.instance:
            raise serializers.ValidationError(
                "Blood requests cannot be edited after creation. "
                "Use the workflow actions."
            )
        return attrs

    def create(self, validated_data):
        request = self.context["request"]

        blood_request = BloodRequest.objects.create(
            requested_by=request.user,
            **validated_data,
        )

        BloodRequestEvent.objects.create(
            blood_request=blood_request,
            actor=request.user,
            action="created",
            note="Blood request created.",
        )

        return blood_request


class BloodRequestRejectSerializer(serializers.Serializer):
    reason = serializers.CharField(
        required=True,
        allow_blank=False,
        trim_whitespace=True,
    )

    def validate_reason(self, value):
        if not value:
            raise serializers.ValidationError(
                "A rejection reason is required."
            )
        return value