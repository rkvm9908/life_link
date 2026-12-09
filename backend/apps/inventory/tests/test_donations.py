
from datetime import timedelta
from decimal import Decimal

import pytest
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from apps.accounts.models import Role, User
from apps.donors.models import DonorProfile
from apps.inventory.models import BloodUnit, Donation
from apps.inventory.services import record_donation


@pytest.fixture
def staff(db):
    return User.objects.create_user(
        email="staff-donation@test.com",
        password="Strong-Test-Pass-123",
        full_name="Staff",
        role=Role.STAFF,
    )


@pytest.fixture
def eligible_donor(db):
    today = timezone.localdate()

    user = User.objects.create_user(
        email="eligible@test.com",
        password="Strong-Test-Pass-123",
        full_name="Eligible Donor",
        role=Role.DONOR,
    )

    return DonorProfile.objects.create(
        user=user,
        blood_group="O-",
        date_of_birth=today.replace(year=today.year - 25),
        weight_kg=Decimal("60.00"),
        city="Chennai",
        pincode="600001",
    )


@pytest.mark.django_db
def test_successful_donation_creates_unit_and_record(
    eligible_donor,
    staff,
):
    today = timezone.localdate()

    donation = record_donation(
        donor_id=eligible_donor.pk,
        component="whole_blood",
        volume_ml=450,
        created_by=staff,
        donated_on=today,
    )

    eligible_donor.refresh_from_db()

    assert Donation.objects.count() == 1
    assert BloodUnit.objects.count() == 1

    assert donation.unit.blood_group == "O-"
    assert donation.unit.volume_ml == 450

    assert eligible_donor.last_donation_date == today


@pytest.mark.django_db
def test_ineligible_donor_cannot_donate(eligible_donor, staff):
    eligible_donor.weight_kg = Decimal("45.00")
    eligible_donor.save()

    with pytest.raises(ValidationError):
        record_donation(
            donor_id=eligible_donor.pk,
            component="whole_blood",
            volume_ml=450,
            created_by=staff,
        )

    assert BloodUnit.objects.count() == 0
    assert Donation.objects.count() == 0


@pytest.mark.django_db
def test_unavailable_donor_cannot_donate(eligible_donor, staff):
    eligible_donor.is_available = False
    eligible_donor.save()

    with pytest.raises(ValidationError):
        record_donation(
            donor_id=eligible_donor.pk,
            component="whole_blood",
            volume_ml=450,
            created_by=staff,
        )

    assert BloodUnit.objects.count() == 0


@pytest.mark.django_db
def test_donation_rejects_future_date(eligible_donor, staff):
    tomorrow = timezone.localdate() + timedelta(days=1)

    with pytest.raises(ValidationError):
        record_donation(
            donor_id=eligible_donor.pk,
            component="whole_blood",
            volume_ml=450,
            created_by=staff,
            donated_on=tomorrow,
        )

    assert BloodUnit.objects.count() == 0


@pytest.mark.django_db
def test_transaction_rolls_back_if_donation_creation_fails(
    eligible_donor,
    staff,
    monkeypatch,
):
    def fail_create(*args, **kwargs):
        raise RuntimeError("Simulated database failure")

    monkeypatch.setattr(
        Donation.objects,
        "create",
        fail_create,
    )

    with pytest.raises(RuntimeError):
        record_donation(
            donor_id=eligible_donor.pk,
            component="whole_blood",
            volume_ml=450,
            created_by=staff,
        )

    eligible_donor.refresh_from_db()

    assert BloodUnit.objects.count() == 0
    assert Donation.objects.count() == 0
    assert eligible_donor.last_donation_date is None
