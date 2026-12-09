from django.shortcuts import get_object_or_404

from rest_framework import generics
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import Role
from apps.accounts.permissions import IsStaffOrAdmin

from .models import BloodRequest
from .serializers import (
    BloodRequestRejectSerializer,
    BloodRequestSerializer,
)
from .services import (
    approve_request,
    cancel_request,
    fulfil_request,
    reject_request,
)


class IsRecipient(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == Role.RECIPIENT
        )


class IsRecipientOrStaff(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in (
                Role.RECIPIENT,
                Role.STAFF,
                Role.ADMIN,
            )
        )


class BloodRequestListCreateView(generics.ListCreateAPIView):
    serializer_class = BloodRequestSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsRecipient()]
        return [IsRecipientOrStaff()]

    def get_queryset(self):
        queryset = (
            BloodRequest.objects
            .select_related(
                "requested_by",
                "hospital",
                "reviewed_by",
            )
            .prefetch_related(
                "allocations__blood_unit",
                "events__actor",
            )
        )

        user = self.request.user

        if user.role == Role.RECIPIENT:
            queryset = queryset.filter(requested_by=user)

        status = self.request.query_params.get("status")
        blood_group = self.request.query_params.get("blood_group")
        urgency = self.request.query_params.get("urgency")
        hospital_id = self.request.query_params.get("hospital")

        if status:
            queryset = queryset.filter(status=status)

        if blood_group:
            queryset = queryset.filter(blood_group=blood_group)

        if urgency:
            queryset = queryset.filter(urgency=urgency)

        if hospital_id:
            queryset = queryset.filter(hospital_id=hospital_id)

        return queryset


class BloodRequestDetailView(generics.RetrieveAPIView):
    serializer_class = BloodRequestSerializer
    permission_classes = [IsRecipientOrStaff]

    def get_queryset(self):
        queryset = (
            BloodRequest.objects
            .select_related(
                "requested_by",
                "hospital",
                "reviewed_by",
            )
            .prefetch_related(
                "allocations__blood_unit",
                "events__actor",
            )
        )

        if self.request.user.role == Role.RECIPIENT:
            queryset = queryset.filter(
                requested_by=self.request.user
            )

        return queryset


class BloodRequestCancelView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        blood_request = get_object_or_404(
            BloodRequest,
            pk=pk,
        )

        result = cancel_request(
            request_id=blood_request.pk,
            actor=request.user,
        )

        return Response(BloodRequestSerializer(result).data)


class BloodRequestApproveView(APIView):
    permission_classes = [IsStaffOrAdmin]

    def post(self, request, pk):
        result = approve_request(
            request_id=pk,
            actor=request.user,
        )

        return Response(BloodRequestSerializer(result).data)


class BloodRequestRejectView(APIView):
    permission_classes = [IsStaffOrAdmin]

    def post(self, request, pk):
        serializer = BloodRequestRejectSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        result = reject_request(
            request_id=pk,
            actor=request.user,
            reason=serializer.validated_data["reason"],
        )

        return Response(BloodRequestSerializer(result).data)


class BloodRequestFulfilView(APIView):
    permission_classes = [IsStaffOrAdmin]

    def post(self, request, pk):
        result = fulfil_request(
            request_id=pk,
            actor=request.user,
        )

        return Response(BloodRequestSerializer(result).data)