
import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from apps.accounts.models import User, Role


@pytest.mark.django_db
def test_donor_can_create_own_profile():
    user = User.objects.create_user(
        email="profile@test.com",
        password="Strong-Test-Pass-123",
        full_name="Test Donor",
        role=Role.DONOR,
    )

    client = APIClient()
    client.force_authenticate(user)

    response = client.put(
        "/api/v1/donors/me/",
        {
            "blood_group": "O+",
            "date_of_birth": "2000-01-01",
            "weight_kg": "60.00",
            "city": "Chennai",
            "pincode": "600001",
            "is_available": True,
        },
        format="json",
    )

    assert response.status_code == 200
    assert response.data["user"]["email"] == "profile@test.com"
    assert response.data["is_eligible"] is True
    assert response.data["total_donations"] == 0
    assert response.data["total_donated_ml"] == 0


@pytest.mark.django_db
def test_donor_cannot_change_last_donation_date():
    user = User.objects.create_user(
        email="profile2@test.com",
        password="Strong-Test-Pass-123",
        full_name="Test Donor",
        role=Role.DONOR,
    )

    client = APIClient()
    client.force_authenticate(user)

    response = client.put(
        "/api/v1/donors/me/",
        {
            "blood_group": "O+",
            "date_of_birth": "2000-01-01",
            "weight_kg": "60.00",
            "city": "Chennai",
            "pincode": "600001",
            "last_donation_date": "2026-01-01",
        },
        format="json",
    )

    assert response.status_code == 200
    assert response.data["last_donation_date"] is None


@pytest.mark.django_db
def test_recipient_cannot_manage_donor_profile():
    user = User.objects.create_user(
        email="recipient-profile@test.com",
        password="Strong-Test-Pass-123",
        full_name="Recipient",
        role=Role.RECIPIENT,
    )

    client = APIClient()
    client.force_authenticate(user)

    response = client.get("/api/v1/donors/me/")

    assert response.status_code == 403


@pytest.mark.django_db
def test_anonymous_user_cannot_access_donor_profile():
    client = APIClient()

    response = client.get("/api/v1/donors/me/")

    assert response.status_code == 401
