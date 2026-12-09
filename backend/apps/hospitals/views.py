from rest_framework import mixins, viewsets

from apps.accounts.permissions import IsStaffOrAdmin

from .models import Hospital
from .serializers import HospitalSerializer


class HospitalViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = HospitalSerializer
    permission_classes = [IsStaffOrAdmin]
    queryset = Hospital.objects.all()

    def get_queryset(self):
        queryset = super().get_queryset()

        city = self.request.query_params.get("city")
        active = self.request.query_params.get("is_active")

        if city:
            queryset = queryset.filter(city__iexact=city.strip())

        if active is not None:
            if active.lower() in ("true", "1"):
                queryset = queryset.filter(is_active=True)
            elif active.lower() in ("false", "0"):
                queryset = queryset.filter(is_active=False)

        return queryset

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)