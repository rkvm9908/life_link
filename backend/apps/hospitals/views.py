
from rest_framework import generics, mixins, viewsets
from rest_framework.permissions import IsAuthenticated

from apps.accounts.permissions import IsStaffOrAdmin
from django.db import transaction

from apps.core.services import log_audit_event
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
        name = self.request.query_params.get("name")
        pincode = self.request.query_params.get("pincode")
        active = self.request.query_params.get("is_active")
        if city:
            queryset = queryset.filter(city__icontains=city.strip())
        if name:
            queryset = queryset.filter(name__icontains=name.strip())
        if pincode:
            queryset = queryset.filter(pincode__startswith=pincode.strip())
        if active is not None:
            value = active.lower()
            if value not in ("true", "false", "1", "0"):
                from rest_framework.exceptions import ValidationError
                raise ValidationError({
                    "is_active": "Use true or false."
                })
            queryset = queryset.filter(
                is_active=value in ("true", "1")
            )
        return queryset

    @transaction.atomic
    def perform_create(self, serializer):
        hospital = serializer.save(created_by=self.request.user)

        log_audit_event(
            actor=self.request.user,
            action="hospital.created",
            target=hospital,
        )

    @transaction.atomic
    def perform_update(self, serializer):
        hospital = serializer.save()

        log_audit_event(
            actor=self.request.user,
            action="hospital.updated",
            target=hospital,
        )
