from django.db import connection
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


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
    return Response({"status": "UP" if db == "up" else "DEGRADED", "database": db})
