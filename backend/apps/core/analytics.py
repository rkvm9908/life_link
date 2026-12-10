from datetime import date, datetime

from django.db.models import Count
from django.db.models.functions import TruncMonth
from django.utils import timezone

from apps.blood_requests.models import BloodRequest, BloodRequestEvent
from apps.inventory.models import Donation


def _get_month_starts(today: date, count: int = 6) -> list[date]:
    current_index = today.year * 12 + today.month - 1
    months = []

    for offset in reversed(range(count)):
        index = current_index - offset
        year, month_index = divmod(index, 12)
        months.append(date(year, month_index + 1, 1))

    return months


def _format_timestamp(value: datetime) -> str:
    return value.isoformat()


def get_dashboard_analytics():
    today = timezone.localdate()
    months = _get_month_starts(today)
    start_date = months[0]

    donation_rows = (
        Donation.objects
        .filter(
            donated_on__gte=start_date,
            donated_on__lte=today,
        )
        .annotate(month=TruncMonth("donated_on"))
        .values("month")
        .annotate(total=Count("id"))
    )

    request_rows = (
        BloodRequest.objects
        .filter(
            created_at__date__gte=start_date,
            created_at__date__lte=today,
        )
        .annotate(month=TruncMonth("created_at"))
        .values("month")
        .annotate(total=Count("id"))
    )

    donation_counts = {
        row["month"].strftime("%Y-%m"): row["total"]
        for row in donation_rows
    }

    request_counts = {
        row["month"].strftime("%Y-%m"): row["total"]
        for row in request_rows
    }

    monthly_activity = []

    for month in months:
        key = month.strftime("%Y-%m")

        monthly_activity.append({
            "month": key,
            "label": month.strftime("%b %Y"),
            "donations": donation_counts.get(key, 0),
            "requests": request_counts.get(key, 0),
        })

    donation_activities = (
        Donation.objects
        .filter(created_at__date__gte=start_date)
        .select_related("unit")
        .order_by("-created_at")
        .values(
            "id",
            "created_at",
            "unit__blood_group",
            "unit__component",
        )[:10]
    )

    request_activities = (
        BloodRequestEvent.objects
        .filter(created_at__date__gte=start_date)
        .select_related("blood_request")
        .order_by("-created_at")
        .values(
            "id",
            "created_at",
            "action",
            "blood_request_id",
            "blood_request__blood_group",
            "blood_request__component",
        )[:10]
    )

    recent_activity = []

    for item in donation_activities:
        recent_activity.append({
            "id": f"donation-{item['id']}",
            "type": "donation",
            "title": "Donation recorded",
            "details": (
                f"{item['unit__blood_group']} · "
                f"{item['unit__component']}"
            ),
            "created_at": _format_timestamp(item["created_at"]),
            "_sort": item["created_at"],
        })

    for item in request_activities:
        recent_activity.append({
            "id": f"request-event-{item['id']}",
            "type": "request",
            "title": (
                f"Request {item['action'].replace('_', ' ')}"
            ),
            "details": (
                f"Request #{item['blood_request_id']} · "
                f"{item['blood_request__blood_group']} · "
                f"{item['blood_request__component']}"
            ),
            "created_at": _format_timestamp(item["created_at"]),
            "_sort": item["created_at"],
        })

    recent_activity.sort(
        key=lambda item: item["_sort"],
        reverse=True,
    )

    for item in recent_activity:
        item.pop("_sort")

    recent_activity = recent_activity[:10]

    return {
        "generated_at": timezone.now(),
        "period_months": 6,
        "summary": {
            "total_donations": sum(
                item["donations"] for item in monthly_activity
            ),
            "total_requests": sum(
                item["requests"] for item in monthly_activity
            ),
        },
        "monthly_activity": monthly_activity,
        "recent_activity": recent_activity,
    }