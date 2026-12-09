
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import generics
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated

from apps.accounts.models import Role
from apps.accounts.permissions import IsStaffOrAdmin
from .models import DonorProfile
from .serializers import DonorProfileSerializer


class DonorMeView(generics.GenericAPIView):
    serializer_class = DonorProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_profile(self):
        if self.request.user.role != Role.DONOR:
            raise PermissionDenied("Only donors can manage their profile.")

        return get_object_or_404(
            DonorProfile,
            user=self.request.user,
        )

    def get(self, request):
        profile = self.get_profile()
        return self.respond(profile)

    def respond(self, profile):
        serializer = self.get_serializer(profile)
        return self.get_success_response(serializer)

    def get_success_response(self, serializer):
        from rest_framework.response import Response
        return Response(serializer.data)

    def put(self, request):
        if request.user.role != Role.DONOR:
            raise PermissionDenied("Only donors can manage their profile.")

        instance = DonorProfile.objects.filter(
            user=request.user
        ).first()

        serializer = self.get_serializer(
            instance,
            data=request.data,
        )
        serializer.is_valid(raise_exception=True)

        profile = serializer.save(user=request.user)
        return self.respond(profile)

    def patch(self, request):
        profile = self.get_profile()

        serializer = self.get_serializer(
            profile,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)
        profile = serializer.save()

        return self.respond(profile)


class DonorListView(generics.ListAPIView):
    serializer_class = DonorProfileSerializer
    permission_classes = [IsStaffOrAdmin]

    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["blood_group", "city", "is_available"]

    def get_queryset(self):
        queryset = DonorProfile.objects.select_related("user")

        eligible = self.request.query_params.get("eligible")

        if eligible is not None:
            if eligible.lower() not in ("true", "false"):
                from rest_framework.exceptions import ValidationError
                raise ValidationError({
                    "eligible": "Use true or false."
                })

            expected = eligible.lower() == "true"
            ids = [
                profile.pk
                for profile in queryset
                if profile.is_eligible == expected
            ]
            queryset = queryset.filter(pk__in=ids)

        return queryset


class DonorDetailView(generics.RetrieveAPIView):
    queryset = DonorProfile.objects.select_related("user")
    serializer_class = DonorProfileSerializer
    permission_classes = [IsStaffOrAdmin]
