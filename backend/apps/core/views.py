from django.db import connection

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsStaffOrAdmin
from .analytics import get_dashboard_analytics


@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):
    """Used by the host (Render etc.) and uptime monitors."""
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        db = "up"
    except Exception:
        db = "down"

    return Response({
        "status": "UP" if db == "up" else "DEGRADED",
        "database": db,
    })


class DashboardAnalyticsView(APIView):
    permission_classes = [IsStaffOrAdmin]

    def get(self, request):
        return Response(get_dashboard_analytics())