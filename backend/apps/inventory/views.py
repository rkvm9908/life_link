
from datetime import timedelta
from django.db.models import Count, Sum
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework.exceptions import PermissionDenied, ValidationError
from apps.accounts.models import Role
from apps.donors.models import BloodGroup, DonorProfile
from apps.core.services import log_audit_event
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsStaffOrAdmin
from .compatibility import can_donate_to, can_receive_from
from .filters import BloodUnitFilter
from .models import BloodUnit, BloodUnitStatus, Donation
from .serializers import (
    BloodUnitSerializer,
    BloodUnitStatusSerializer,
    DonationCreateSerializer,
    DonationSerializer,
)
from .services import record_donation


class BloodUnitListCreateView(generics.ListCreateAPIView):
    queryset = BloodUnit.objects.select_related(
        "donor__user",
        "created_by",
    )
    serializer_class = BloodUnitSerializer
    permission_classes = [IsStaffOrAdmin]
    filter_backends = [DjangoFilterBackend]
    filterset_class = BloodUnitFilter

    @transaction.atomic
    def perform_create(self, serializer):
        unit = serializer.save(created_by=self.request.user)

        log_audit_event(
            actor=self.request.user,
            action="inventory.blood_unit.created",
            target=unit,
        )


class BloodUnitUpdateView(generics.UpdateAPIView):
    queryset = BloodUnit.objects.all()
    serializer_class = BloodUnitStatusSerializer
    permission_classes = [IsStaffOrAdmin]
    http_method_names = ["patch", "head", "options"]

    @transaction.atomic
    def perform_update(self, serializer):
        unit = serializer.save()

        log_audit_event(
            actor=self.request.user,
            action="inventory.blood_unit.status_updated",
            target=unit,
        )


class StockView(APIView):
    permission_classes = [IsStaffOrAdmin]

    def get(self, request):
        today = timezone.localdate()

        rows = (
            BloodUnit.objects
            .filter(
                status=BloodUnitStatus.AVAILABLE,
                expires_on__gte=today,
            )
            .values("blood_group")
            .annotate(
                units=Count("id"),
                volume_ml=Sum("volume_ml"),
            )
            .order_by("blood_group")
        )

        result = {
            group: {"units": 0, "volume_ml": 0}
            for group in BloodGroup.values
        }

        for row in rows:
            result[row["blood_group"]] = {
                "units": row["units"],
                "volume_ml": row["volume_ml"] or 0,
            }

        return Response(result)


class PublicStockView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        today = timezone.localdate()

        rows = (
            BloodUnit.objects
            .filter(
                status=BloodUnitStatus.AVAILABLE,
                expires_on__gte=today,
            )
            .values("blood_group")
            .annotate(units=Count("id"))
        )

        result = {
            group: 0 for group in BloodGroup.values
        }

        for row in rows:
            result[row["blood_group"]] = row["units"]

        return Response({
            "stock": result,
            "updated_at": timezone.now(),
        })


class ExpiringUnitsView(generics.ListAPIView):
    serializer_class = BloodUnitSerializer
    permission_classes = [IsStaffOrAdmin]

    def get_queryset(self):
        today = timezone.localdate()

        raw_days = self.request.query_params.get("days", "7")

        try:
            days = int(raw_days)
        except (ValueError, TypeError):
            raise ValidationError({
                "days": "Must be a valid integer."
            })

        if not 1 <= days <= 365:
            raise ValidationError({
                "days": "Must be between 1 and 365."
            })

        return BloodUnit.objects.filter(
            status=BloodUnitStatus.AVAILABLE,
            expires_on__gte=today,
            expires_on__lte=today + timedelta(days=days),
        ).select_related("donor__user", "created_by")


class DonationCreateView(APIView):
    permission_classes = [IsStaffOrAdmin]

    @transaction.atomic
    def post(self, request):
        input_serializer = DonationCreateSerializer(
            data=request.data
        )
        input_serializer.is_valid(raise_exception=True)

        data = input_serializer.validated_data

        donation = record_donation(
            donor_id=data["donor"].pk,
            component=data["component"],
            volume_ml=data["volume_ml"],
            created_by=request.user,
            donated_on=data.get("donated_on"),
        )

        log_audit_event(
            actor=request.user,
            action="inventory.blood_unit.created",
            target=donation.unit,
        )

        log_audit_event(
            actor=request.user,
            action="inventory.donation.recorded",
            target=donation,
        )
        output_serializer = DonationSerializer(donation)

        return Response(
            output_serializer.data,
            status=201,
        )


class DonorDonationHistoryView(generics.ListAPIView):
    serializer_class = DonationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role != Role.DONOR:
            raise PermissionDenied(
                "Only donors can view their donation history."
            )

        donor = get_object_or_404(
            DonorProfile,
            user=self.request.user,
        )

        return (
            Donation.objects
            .filter(donor=donor)
            .select_related(
                "donor__user",
                "unit",
            )
            .order_by("-donated_on", "-created_at")
        )

class CompatibilityView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        blood_group = request.query_params.get("blood_group")
        mode = request.query_params.get("mode")

        if blood_group not in BloodGroup.values:
            raise ValidationError({
                "blood_group": "Provide a valid blood group."
            })

        if mode not in ("donate", "receive"):
            raise ValidationError({
                "mode": "Use donate or receive."
            })

        if mode == "donate":
            compatible = can_donate_to(blood_group)
            description = "Compatible recipient blood groups"

        else:
            compatible = can_receive_from(blood_group)
            description = "Compatible donor blood groups"

        return Response({
            "blood_group": blood_group,
            "mode": mode,
            "description": description,
            "compatible_groups": compatible,
        })
