from datetime import timedelta

from django.conf import settings
from django.db.models import Count
from django.utils import timezone

from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsStaffOrAdmin
from apps.donors.models import BloodGroup
from apps.inventory.models import BloodUnit, BloodUnitStatus


class AlertsView(APIView):
    permission_classes = [IsAuthenticated, IsStaffOrAdmin]

    def get(self, request):
        today = timezone.localdate()

        threshold = settings.LOW_STOCK_THRESHOLD_UNITS
        expiry_limit = today + timedelta(days=7)

        available_units = BloodUnit.objects.filter(
            status=BloodUnitStatus.AVAILABLE,
            expires_on__gte=today,
        )

        stock_counts = {
            row["blood_group"]: row["units"]
            for row in (
                available_units
                .values("blood_group")
                .annotate(units=Count("id"))
            )
        }

        low_stock = [
            {
                "blood_group": group,
                "available_units": stock_counts.get(group, 0),
                "threshold": threshold,
            }
            for group in BloodGroup.values
            if stock_counts.get(group, 0) < threshold
        ]

        expiring_units = (
            available_units
            .filter(expires_on__lte=expiry_limit)
            .order_by("expires_on", "created_at")
            .values(
                "id",
                "blood_group",
                "component",
                "volume_ml",
                "expires_on",
            )
        )

        expiring = [
            {
                "id": unit["id"],
                "blood_group": unit["blood_group"],
                "component": unit["component"],
                "volume_ml": unit["volume_ml"],
                "expires_on": unit["expires_on"],
                "days_until_expiry": (
                    unit["expires_on"] - today
                ).days,
            }
            for unit in expiring_units
        ]

        return Response({
            "generated_at": timezone.now(),
            "low_stock_threshold": threshold,
            "summary": {
                "low_stock_groups": len(low_stock),
                "expiring_units": len(expiring),
            },
            "low_stock": low_stock,
            "expiring_units": expiring,
        })