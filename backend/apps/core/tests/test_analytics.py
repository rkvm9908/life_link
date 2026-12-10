from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from apps.accounts.models import Role, User
from apps.blood_requests.models import (
    BloodRequest,
    BloodRequestEvent,
)
from apps.donors.models import DonorProfile
from apps.hospitals.models import Hospital
from apps.inventory.models import BloodUnit, Donation


ANALYTICS_URL = "/api/v1/analytics/dashboard/"


@pytest.fixture
def staff_user(db):
    return User.objects.create_user(
        email="analytics-staff@test.com",
        password="Strong-Test-Pass-123",
        full_name="Analytics Staff",
        role=Role.STAFF,
    )


@pytest.fixture
def staff_client(staff_user):
    client = APIClient()
    client.force_authenticate(staff_user)
    return client


@pytest.fixture
def donor_profile(db):
    user = User.objects.create_user(
        email="analytics-donor@test.com",
        password="Strong-Test-Pass-123",
        full_name="Private Donor",
        role=Role.DONOR,
    )

    return DonorProfile.objects.create(
        user=user,
        blood_group="O+",
        date_of_birth=timezone.localdate().replace(year=1995),
        weight_kg=60,
        city="Chennai",
        pincode="600001",
    )


@pytest.fixture
def recipient_user(db):
    return User.objects.create_user(
        email="analytics-recipient@test.com",
        password="Strong-Test-Pass-123",
        full_name="Private Recipient",
        role=Role.RECIPIENT,
    )


@pytest.fixture
def hospital(db, staff_user):
    return Hospital.objects.create(
        name="LifeLink Test Hospital",
        address="Test address",
        city="Chennai",
        pincode="600001",
        phone="9000000000",
        created_by=staff_user,
    )


@pytest.mark.django_db
def test_analytics_requires_authentication():
    response = APIClient().get(ANALYTICS_URL)

    assert response.status_code == 401


@pytest.mark.django_db
@pytest.mark.parametrize(
    "role",
    [Role.DONOR, Role.RECIPIENT],
)
def test_analytics_is_restricted_to_staff_and_admin(role):
    user = User.objects.create_user(
        email=f"analytics-{role}@test.com",
        password="Strong-Test-Pass-123",
        full_name="Regular User",
        role=role,
    )

    client = APIClient()
    client.force_authenticate(user)

    response = client.get(ANALYTICS_URL)

    assert response.status_code == 403


@pytest.mark.django_db
def test_analytics_returns_six_months_and_empty_activity(staff_client):
    response = staff_client.get(ANALYTICS_URL)

    assert response.status_code == 200
    assert response.data["period_months"] == 6
    assert len(response.data["monthly_activity"]) == 6
    assert response.data["summary"] == {
        "total_donations": 0,
        "total_requests": 0,
    }
    assert response.data["recent_activity"] == []

    for month in response.data["monthly_activity"]:
        assert month["donations"] == 0
        assert month["requests"] == 0


@pytest.mark.django_db
def test_analytics_counts_donations_and_requests(
    staff_client,
    staff_user,
    donor_profile,
    recipient_user,
    hospital,
):
    today = timezone.localdate()

    unit = BloodUnit.objects.create(
        blood_group="O+",
        component="rbc",
        volume_ml=300,
        collected_on=today,
        expires_on=today + timedelta(days=30),
        donor=donor_profile,
        created_by=staff_user,
    )

    Donation.objects.create(
        donor=donor_profile,
        unit=unit,
        donated_on=today,
    )

    blood_request = BloodRequest.objects.create(
        requested_by=recipient_user,
        hospital=hospital,
        blood_group="O+",
        component="rbc",
        requested_volume_ml=300,
        required_by=today + timedelta(days=2),
    )

    BloodRequestEvent.objects.create(
        blood_request=blood_request,
        actor=recipient_user,
        action="created",
        note="Test request created.",
    )

    response = staff_client.get(ANALYTICS_URL)

    assert response.status_code == 200
    assert response.data["summary"]["total_donations"] == 1
    assert response.data["summary"]["total_requests"] == 1

    current_month = today.strftime("%Y-%m")

    month_data = next(
        item
        for item in response.data["monthly_activity"]
        if item["month"] == current_month
    )

    assert month_data["donations"] == 1
    assert month_data["requests"] == 1


@pytest.mark.django_db
def test_recent_activity_does_not_expose_personal_details(
    staff_client,
    staff_user,
    donor_profile,
    recipient_user,
    hospital,
):
    today = timezone.localdate()

    unit = BloodUnit.objects.create(
        blood_group="A+",
        component="rbc",
        volume_ml=300,
        collected_on=today,
        expires_on=today + timedelta(days=30),
        donor=donor_profile,
        created_by=staff_user,
    )

    Donation.objects.create(
        donor=donor_profile,
        unit=unit,
        donated_on=today,
    )

    blood_request = BloodRequest.objects.create(
        requested_by=recipient_user,
        hospital=hospital,
        blood_group="A+",
        component="rbc",
        requested_volume_ml=300,
        required_by=today + timedelta(days=2),
    )

    BloodRequestEvent.objects.create(
        blood_request=blood_request,
        actor=recipient_user,
        action="created",
    )

    response = staff_client.get(ANALYTICS_URL)

    assert response.status_code == 200

    response_text = str(response.data)

    assert "analytics-donor@test.com" not in response_text
    assert "analytics-recipient@test.com" not in response_text
    assert "Private Donor" not in response_text
    assert "Private Recipient" not in response_text

    assert len(response.data["recent_activity"]) == 2