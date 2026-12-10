from rest_framework import generics
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.models import Role
from .models import RecipientProfile
from .serializers import RecipientProfileSerializer
from django.shortcuts import get_object_or_404

class RecipientMeView(generics.GenericAPIView):
    serializer_class = RecipientProfileSerializer
    permission_classes = [IsAuthenticated]

    def check_role(self):
        if self.request.user.role != Role.RECIPIENT:
            raise PermissionDenied(
                "Only recipients can manage recipient profiles."
            )

    def get(self, request):
        self.check_role()
        profile = get_object_or_404(
            RecipientProfile,
            user=request.user,
        )
        return Response(self.get_serializer(profile).data)

    def put(self, request):
        self.check_role()

        profile = RecipientProfile.objects.filter(
            user=request.user
        ).first()

        serializer = self.get_serializer(
            profile,
            data=request.data,
        )
        serializer.is_valid(raise_exception=True)
        profile = serializer.save(user=request.user)

        return Response(self.get_serializer(profile).data)

    def patch(self, request):
        self.check_role()

        profile = RecipientProfile.objects.get(user=request.user)

        serializer = self.get_serializer(
            profile,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)
        profile = serializer.save()

        return Response(self.get_serializer(profile).data)