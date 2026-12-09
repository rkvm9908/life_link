
from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from apps.accounts.models import Role, User
from apps.donors.models import DonorProfile
from apps.inventory.models import BloodUnit, BloodUnitStatus


@pytest.fixture
def staff_user(db):
    return User.objects.create_user(
        email="staff@test.com",
        password="Strong-Test-Pass-123",
        full_name="Staff User",
        role=Role.STAFF,
    )


@pytest.fixture
def donor_profile(db):
    user = User.objects.create_user(
        email="donor@test.com",
        password="Strong-Test-Pass-123",
        full_name="Donor User",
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


@pytest.mark.django_db
def test_blood_unit_default_expiry(staff_user):
    today = timezone.localdate()

    unit = BloodUnit.objects.create(
        blood_group="O+",
        component="platelets",
        volume_ml=250,
        collected_on=today,
        created_by=staff_user,
    )

    assert unit.expires_on == today + timedelta(days=5)


@pytest.mark.django_db
def test_expired_unit_not_in_stock(staff_user):
    today = timezone.localdate()

    BloodUnit.objects.create(
        blood_group="O+",
        component="rbc",
        volume_ml=300,
        collected_on=today - timedelta(days=50),
        expires_on=today - timedelta(days=1),
        status=BloodUnitStatus.AVAILABLE,
        created_by=staff_user,
    )

    BloodUnit.objects.create(
        blood_group="O+",
        component="rbc",
        volume_ml=300,
        collected_on=today - timedelta(days=10),
        expires_on=today + timedelta(days=10),
        status=BloodUnitStatus.AVAILABLE,
        created_by=staff_user,
    )

    client = APIClient()
    client.force_authenticate(staff_user)

    response = client.get("/api/v1/inventory/stock/")

    assert response.status_code == 200
    assert response.data["O+"]["units"] == 1
    assert response.data["O+"]["volume_ml"] == 300


@pytest.mark.django_db
def test_public_stock_does_not_expose_donor_details(staff_user, donor_profile):
    today = timezone.localdate()

    BloodUnit.objects.create(
        blood_group="O+",
        component="rbc",
        volume_ml=300,
        collected_on=today,
        created_by=staff_user,
        donor=donor_profile,
    )

    client = APIClient()
    response = client.get("/api/v1/inventory/stock/public/")

    assert response.status_code == 200
    assert response.data["stock"]["O+"] == 1

    response_text = str(response.data)

    assert "donor@test.com" not in response_text
    assert "Donor User" not in response_text


@pytest.mark.django_db
def test_expire_command_marks_old_units(staff_user):
    from django.core.management import call_command

    today = timezone.localdate()

    unit = BloodUnit.objects.create(
        blood_group="A+",
        component="rbc",
        volume_ml=300,
        collected_on=today - timedelta(days=50),
        expires_on=today - timedelta(days=1),
        created_by=staff_user,
    )

    call_command("expire_units")

    unit.refresh_from_db()

    assert unit.status == BloodUnitStatus.EXPIRED


@pytest.mark.django_db
def test_donor_cannot_access_inventory():
    user = User.objects.create_user(
        email="donor2@test.com",
        password="Strong-Test-Pass-123",
        full_name="Donor",
        role=Role.DONOR,
    )

    client = APIClient()
    client.force_authenticate(user)

    response = client.get("/api/v1/inventory/units/")

    assert response.status_code == 403


@pytest.mark.django_db
def test_recipient_cannot_access_inventory():
    user = User.objects.create_user(
        email="recipient@test.com",
        password="Strong-Test-Pass-123",
        full_name="Recipient",
        role=Role.RECIPIENT,
    )

    client = APIClient()
    client.force_authenticate(user)

    assert client.get("/api/v1/inventory/units/").status_code == 403
