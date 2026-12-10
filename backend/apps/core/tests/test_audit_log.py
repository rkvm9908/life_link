from datetime import date, timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from apps.accounts.models import Role, User
from apps.blood_requests.models import (
    BloodRequest,
    BloodRequestStatus,
)
from apps.core.models import AuditLog
from apps.donors.models import DonorProfile
from apps.hospitals.models import Hospital
from apps.inventory.models import BloodUnit, Donation


@pytest.fixture
def client():
    return APIClient()


@pytest.fixture
def staff_user(db):
    return User.objects.create_user(
        email="audit-staff@lifelink.test",
        password="Strong-Pass-123",
        full_name="Audit Staff",
        role=Role.STAFF,
    )


@pytest.fixture
def recipient_user(db):
    return User.objects.create_user(
        email="audit-recipient@lifelink.test",
        password="Strong-Pass-123",
        full_name="Audit Recipient",
        role=Role.RECIPIENT,
    )


@pytest.fixture
def hospital(db):
    return Hospital.objects.create(
        name="Audit Blood Centre",
        address="Main Road",
        city="Chennai",
        pincode="600001",
        phone="9876543210",
    )


@pytest.fixture
def blood_request(db, recipient_user, hospital):
    return BloodRequest.objects.create(
        requested_by=recipient_user,
        hospital=hospital,
        blood_group="O+",
        component="rbc",
        requested_volume_ml=600,
        required_by=timezone.localdate() + timedelta(days=2),
    )


@pytest.fixture
def donor_profile(db):
    donor_user = User.objects.create_user(
        email="audit-donor@lifelink.test",
        password="Strong-Pass-123",
        full_name="Audit Donor",
        role=Role.DONOR,
    )

    return DonorProfile.objects.create(
        user=donor_user,
        blood_group="O+",
        date_of_birth=date(1995, 1, 1),
        weight_kg=60,
        city="Chennai",
        pincode="600001",
    )


@pytest.mark.django_db
def test_audit_log_stores_actor_action_and_target(staff_user, hospital):
    from apps.core.services import log_audit_event

    event = log_audit_event(
        actor=staff_user,
        action="hospital.created",
        target=hospital,
    )

    assert event.actor == staff_user
    assert event.action == "hospital.created"
    assert event.target == hospital
    assert event.timestamp is not None


@pytest.mark.django_db
def test_audit_log_survives_actor_deletion(staff_user, hospital):
    from apps.core.services import log_audit_event

    event = log_audit_event(
        actor=staff_user,
        action="hospital.created",
        target=hospital,
    )

    staff_user.delete()
    event.refresh_from_db()

    assert event.actor is None
    assert event.target == hospital


@pytest.mark.django_db
def test_staff_hospital_creation_is_audited(client, staff_user):
    client.force_authenticate(user=staff_user)

    response = client.post(
        "/api/v1/hospitals/",
        {
            "name": "New Blood Centre",
            "address": "Central Road",
            "city": "Chennai",
            "pincode": "600010",
            "phone": "9876543210",
        },
        format="json",
    )

    assert response.status_code == 201

    hospital = Hospital.objects.get(name="New Blood Centre")
    event = AuditLog.objects.get(action="hospital.created")

    assert event.actor == staff_user
    assert event.target == hospital


@pytest.mark.django_db
def test_staff_hospital_update_is_audited(
    client,
    staff_user,
    hospital,
):
    client.force_authenticate(user=staff_user)

    response = client.patch(
        f"/api/v1/hospitals/{hospital.pk}/",
        {"is_active": False},
        format="json",
    )

    assert response.status_code == 200

    event = AuditLog.objects.get(action="hospital.updated")

    assert event.actor == staff_user
    assert event.target == hospital


@pytest.mark.django_db
def test_staff_blood_unit_creation_is_audited(client, staff_user):
    client.force_authenticate(user=staff_user)

    response = client.post(
        "/api/v1/inventory/units/",
        {
            "blood_group": "O+",
            "component": "rbc",
            "volume_ml": 300,
            "collected_on": timezone.localdate().isoformat(),
        },
        format="json",
    )

    assert response.status_code == 201

    unit = BloodUnit.objects.get()
    event = AuditLog.objects.get(
        action="inventory.blood_unit.created"
    )

    assert event.actor == staff_user
    assert event.target == unit


@pytest.mark.django_db
def test_staff_blood_unit_status_update_is_audited(
    client,
    staff_user,
):
    unit = BloodUnit.objects.create(
        blood_group="O+",
        component="rbc",
        volume_ml=300,
        created_by=staff_user,
    )

    client.force_authenticate(user=staff_user)

    response = client.patch(
        f"/api/v1/inventory/units/{unit.pk}/",
        {"status": "discarded"},
        format="json",
    )

    assert response.status_code == 200

    event = AuditLog.objects.get(
        action="inventory.blood_unit.status_updated"
    )

    assert event.actor == staff_user
    assert event.target == unit


@pytest.mark.django_db
def test_staff_donation_creation_is_audited(
    client,
    staff_user,
    donor_profile,
):
    client.force_authenticate(user=staff_user)

    response = client.post(
        "/api/v1/donations/",
        {
            "donor": donor_profile.pk,
            "component": "rbc",
            "volume_ml": 450,
        },
        format="json",
    )

    assert response.status_code == 201

    donation = Donation.objects.get()
    unit = donation.unit

    assert AuditLog.objects.filter(
        actor=staff_user,
        action="inventory.donation.recorded",
        content_type__model="donation",
        object_id=str(donation.pk),
    ).exists()

    assert AuditLog.objects.filter(
        actor=staff_user,
        action="inventory.blood_unit.created",
        content_type__model="bloodunit",
        object_id=str(unit.pk),
    ).exists()


@pytest.mark.django_db
def test_request_approval_is_audited(
    client,
    staff_user,
    blood_request,
):
    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/approve/"
    )

    assert response.status_code == 200

    event = AuditLog.objects.get(action="blood_request.approved")

    assert event.actor == staff_user
    assert event.target == blood_request


@pytest.mark.django_db
def test_request_rejection_is_audited(
    client,
    staff_user,
    blood_request,
):
    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/reject/",
        {"reason": "No matching stock available."},
        format="json",
    )

    assert response.status_code == 200

    event = AuditLog.objects.get(action="blood_request.rejected")

    assert event.actor == staff_user
    assert event.target == blood_request


@pytest.mark.django_db
def test_request_fulfilment_and_unit_usage_are_audited(
    client,
    staff_user,
    blood_request,
):
    unit = BloodUnit.objects.create(
        blood_group="O+",
        component="rbc",
        volume_ml=600,
        created_by=staff_user,
    )

    blood_request.status = BloodRequestStatus.APPROVED
    blood_request.save(update_fields=["status"])

    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/fulfil/"
    )

    assert response.status_code == 200

    assert AuditLog.objects.filter(
        actor=staff_user,
        action="blood_request.fulfilled",
        object_id=str(blood_request.pk),
    ).exists()

    assert AuditLog.objects.filter(
        actor=staff_user,
        action="inventory.blood_unit.used",
        object_id=str(unit.pk),
    ).exists()


@pytest.mark.django_db
def test_failed_fulfilment_does_not_create_audit_log(
    client,
    staff_user,
    blood_request,
):
    blood_request.status = BloodRequestStatus.APPROVED
    blood_request.save(update_fields=["status"])

    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/fulfil/"
    )

    assert response.status_code == 400
    assert AuditLog.objects.count() == 0