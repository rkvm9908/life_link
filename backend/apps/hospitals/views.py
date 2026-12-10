
from rest_framework import generics, mixins, viewsets
from rest_framework.permissions import IsAuthenticated

from apps.accounts.permissions import IsStaffOrAdmin

from .models import Hospital
from .serializers import (
    HospitalDirectorySerializer,
    HospitalSerializer,
)


class HospitalDirectoryView(generics.ListAPIView):
    serializer_class = HospitalDirectorySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Hospital.objects.filter(is_active=True)

        city = self.request.query_params.get("city")
        if city:
            queryset = queryset.filter(city__iexact=city.strip())

        return queryset.order_by("city", "name")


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
