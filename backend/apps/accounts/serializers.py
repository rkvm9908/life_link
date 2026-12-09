from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import Role, User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    # Public sign-up may only create donors or recipients.
    role = serializers.ChoiceField(
        choices=[(Role.DONOR, "Donor"), (Role.RECIPIENT, "Recipient")],
        default=Role.DONOR,
    )

    class Meta:
        model = User
        fields = ("id", "email", "full_name", "phone", "role", "password")
        read_only_fields = ("id",)

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "email", "full_name", "phone", "role", "date_joined")
        read_only_fields = ("id", "email", "role", "date_joined")
