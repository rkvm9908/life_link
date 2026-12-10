from datetime import timedelta

import pytest
from django.test import override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from apps.accounts.models import Role, User
from apps.inventory.models import BloodUnit, BloodUnitStatus


@pytest.fixture
def staff_user(db):
    return User.objects.create_user(
        email="alerts-staff@test.com",
        password="Strong-Test-Pass-123",
        full_name="Alerts Staff",
        role=Role.STAFF,
    )


@pytest.fixture
def donor_user(db):
    return User.objects.create_user(
        email="alerts-donor@test.com",
        password="Strong-Test-Pass-123",
        full_name="Alerts Donor",
        role=Role.DONOR,
    )


@pytest.fixture
def recipient_user(db):
    return User.objects.create_user(
        email="alerts-recipient@test.com",
        password="Strong-Test-Pass-123",
        full_name="Alerts Recipient",
        role=Role.RECIPIENT,
    )


@pytest.mark.django_db
def test_alerts_require_authentication():
    response = APIClient().get(
        "/api/v1/notifications/alerts/"
    )

    assert response.status_code == 401


@pytest.mark.django_db
@pytest.mark.parametrize("role", [Role.DONOR, Role.RECIPIENT])
def test_non_staff_users_cannot_access_alerts(role):
    user = User.objects.create_user(
        email=f"{role}@alerts.test",
        password="Strong-Test-Pass-123",
        full_name="Regular User",
        role=role,
    )

    client = APIClient()
    client.force_authenticate(user)

    response = client.get(
        "/api/v1/notifications/alerts/"
    )

    assert response.status_code == 403


@pytest.mark.django_db
@override_settings(LOW_STOCK_THRESHOLD_UNITS=2)
def test_low_stock_alert_includes_groups_below_threshold(staff_user):
    today = timezone.localdate()

    BloodUnit.objects.create(
        blood_group="O+",
        component="rbc",
        volume_ml=300,
        collected_on=today,
        created_by=staff_user,
    )

    client = APIClient()
    client.force_authenticate(staff_user)

    response = client.get(
        "/api/v1/notifications/alerts/"
    )

    assert response.status_code == 200

    low_stock = {
        item["blood_group"]: item
        for item in response.data["low_stock"]
    }

    assert low_stock["O+"]["available_units"] == 1
    assert low_stock["O+"]["threshold"] == 2
    assert "O-" in low_stock
    assert response.data["summary"]["low_stock_groups"] > 0


@pytest.mark.django_db
def test_expiring_alert_only_includes_available_units_within_seven_days(
    staff_user,
):
    today = timezone.localdate()

    expiring_unit = BloodUnit.objects.create(
        blood_group="A+",
        component="rbc",
        volume_ml=300,
        collected_on=today,
        expires_on=today + timedelta(days=3),
        created_by=staff_user,
    )

    BloodUnit.objects.create(
        blood_group="B+",
        component="rbc",
        volume_ml=300,
        collected_on=today,
        expires_on=today + timedelta(days=10),
        created_by=staff_user,
    )

    BloodUnit.objects.create(
        blood_group="AB+",
        component="rbc",
        volume_ml=300,
        collected_on=today - timedelta(days=50),
        expires_on=today - timedelta(days=1),
        status=BloodUnitStatus.EXPIRED,
        created_by=staff_user,
    )

    client = APIClient()
    client.force_authenticate(staff_user)

    response = client.get(
        "/api/v1/notifications/alerts/"
    )

    assert response.status_code == 200

    expiring_ids = {
        item["id"]
        for item in response.data["expiring_units"]
    }

    assert expiring_unit.id in expiring_ids
    assert len(expiring_ids) == 1

    item = response.data["expiring_units"][0]
    assert item["days_until_expiry"] == 3


@pytest.mark.django_db
def test_alert_response_does_not_expose_donor_details(
    staff_user,
    donor_user,
):
    from apps.donors.models import DonorProfile

    today = timezone.localdate()

    profile = DonorProfile.objects.create(
        user=donor_user,
        blood_group="O+",
        date_of_birth=today.replace(year=1995),
        weight_kg=60,
        city="Chennai",
        pincode="600001",
    )

    BloodUnit.objects.create(
        blood_group="O+",
        component="rbc",
        volume_ml=300,
        collected_on=today,
        created_by=staff_user,
        donor=profile,
        expires_on=today + timedelta(days=2),
    )

    client = APIClient()
    client.force_authenticate(staff_user)

    response = client.get(
        "/api/v1/notifications/alerts/"
    )

    assert response.status_code == 200

    response_text = str(response.data)

    assert donor_user.email not in response_text
    assert donor_user.full_name not in response_text