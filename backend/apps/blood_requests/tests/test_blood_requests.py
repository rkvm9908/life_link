from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from apps.accounts.models import Role, User
from apps.hospitals.models import Hospital
from apps.inventory.models import BloodUnit, BloodUnitStatus

from apps.blood_requests.models import (
    BloodRequest,
    BloodRequestAllocation,
    BloodRequestEvent,
    BloodRequestStatus,
)
from apps.blood_requests.services import fulfil_request


@pytest.fixture
def client():
    return APIClient()


@pytest.fixture
def recipient_user(db):
    return User.objects.create_user(
        email="recipient@lifelink.test",
        password="Strong-Pass-123",
        full_name="Recipient User",
        role=Role.RECIPIENT,
    )


@pytest.fixture
def another_recipient(db):
    return User.objects.create_user(
        email="recipient2@lifelink.test",
        password="Strong-Pass-123",
        full_name="Another Recipient",
        role=Role.RECIPIENT,
    )


@pytest.fixture
def donor_user(db):
    return User.objects.create_user(
        email="donor@lifelink.test",
        password="Strong-Pass-123",
        full_name="Donor User",
        role=Role.DONOR,
    )


@pytest.fixture
def staff_user(db):
    return User.objects.create_user(
        email="staff@lifelink.test",
        password="Strong-Pass-123",
        full_name="Staff User",
        role=Role.STAFF,
    )


@pytest.fixture
def admin_user(db):
    return User.objects.create_user(
        email="admin@lifelink.test",
        password="Strong-Pass-123",
        full_name="Admin User",
        role=Role.ADMIN,
    )


@pytest.fixture
def hospital(db, staff_user):
    return Hospital.objects.create(
        name="City Blood Centre",
        address="Anna Salai",
        city="Chennai",
        pincode="600002",
        phone="9876543210",
        created_by=staff_user,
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


def create_unit(
    *,
    staff_user,
    blood_group="O+",
    component="rbc",
    volume_ml=300,
    expires_in_days=20,
    collected_days_ago=5,
):
    today = timezone.localdate()

    return BloodUnit.objects.create(
        blood_group=blood_group,
        component=component,
        volume_ml=volume_ml,
        collected_on=today - timedelta(days=collected_days_ago),
        expires_on=today + timedelta(days=expires_in_days),
        status=BloodUnitStatus.AVAILABLE,
        created_by=staff_user,
    )


@pytest.mark.django_db
def test_blood_requests_require_authentication(client):
    response = client.get("/api/v1/blood-requests/")

    assert response.status_code == 401


@pytest.mark.django_db
def test_recipient_can_create_blood_request(
    client,
    recipient_user,
    hospital,
):
    client.force_authenticate(user=recipient_user)

    response = client.post(
        "/api/v1/blood-requests/",
        {
            "hospital": hospital.pk,
            "blood_group": "O+",
            "component": "rbc",
            "requested_volume_ml": 600,
            "urgency": "urgent",
            "required_by": (
                timezone.localdate() + timedelta(days=2)
            ).isoformat(),
            "reason": "Emergency patient requirement",
        },
        format="json",
    )

    assert response.status_code == 201

    created = BloodRequest.objects.get()

    assert created.requested_by == recipient_user
    assert created.status == BloodRequestStatus.PENDING
    assert created.fulfilled_volume_ml == 0

    assert BloodRequestEvent.objects.filter(
        blood_request=created,
        action="created",
    ).exists()


@pytest.mark.django_db
def test_donor_cannot_create_blood_request(
    client,
    donor_user,
    hospital,
):
    client.force_authenticate(user=donor_user)

    response = client.post(
        "/api/v1/blood-requests/",
        {
            "hospital": hospital.pk,
            "blood_group": "O+",
            "component": "rbc",
            "requested_volume_ml": 300,
            "required_by": (
                timezone.localdate() + timedelta(days=1)
            ).isoformat(),
        },
        format="json",
    )

    assert response.status_code == 403


@pytest.mark.django_db
def test_staff_cannot_create_recipient_request(
    client,
    staff_user,
    hospital,
):
    client.force_authenticate(user=staff_user)

    response = client.post(
        "/api/v1/blood-requests/",
        {
            "hospital": hospital.pk,
            "blood_group": "O+",
            "component": "rbc",
            "requested_volume_ml": 300,
            "required_by": (
                timezone.localdate() + timedelta(days=1)
            ).isoformat(),
        },
        format="json",
    )

    assert response.status_code == 403


@pytest.mark.django_db
def test_recipient_sees_only_own_requests(
    client,
    recipient_user,
    another_recipient,
    blood_request,
    hospital,
):
    BloodRequest.objects.create(
        requested_by=another_recipient,
        hospital=hospital,
        blood_group="A+",
        component="rbc",
        requested_volume_ml=300,
        required_by=timezone.localdate() + timedelta(days=2),
    )

    client.force_authenticate(user=recipient_user)

    response = client.get("/api/v1/blood-requests/")

    assert response.status_code == 200
    assert response.data["count"] == 1
    assert response.data["results"][0]["id"] == blood_request.pk


@pytest.mark.django_db
def test_recipient_cannot_view_another_users_request(
    client,
    another_recipient,
    blood_request,
):
    client.force_authenticate(user=another_recipient)

    response = client.get(
        f"/api/v1/blood-requests/{blood_request.pk}/"
    )

    assert response.status_code == 404


@pytest.mark.django_db
def test_staff_can_view_all_requests(
    client,
    staff_user,
    blood_request,
):
    client.force_authenticate(user=staff_user)

    response = client.get("/api/v1/blood-requests/")

    assert response.status_code == 200
    assert response.data["count"] == 1


@pytest.mark.django_db
def test_request_rejects_past_required_date(
    client,
    recipient_user,
    hospital,
):
    client.force_authenticate(user=recipient_user)

    response = client.post(
        "/api/v1/blood-requests/",
        {
            "hospital": hospital.pk,
            "blood_group": "O+",
            "component": "rbc",
            "requested_volume_ml": 300,
            "required_by": (
                timezone.localdate() - timedelta(days=1)
            ).isoformat(),
        },
        format="json",
    )

    assert response.status_code == 400
    assert "required_by" in response.data


@pytest.mark.django_db
def test_request_rejects_zero_volume(
    client,
    recipient_user,
    hospital,
):
    client.force_authenticate(user=recipient_user)

    response = client.post(
        "/api/v1/blood-requests/",
        {
            "hospital": hospital.pk,
            "blood_group": "O+",
            "component": "rbc",
            "requested_volume_ml": 0,
            "required_by": (
                timezone.localdate() + timedelta(days=1)
            ).isoformat(),
        },
        format="json",
    )

    assert response.status_code == 400


@pytest.mark.django_db
def test_request_rejects_inactive_hospital(
    client,
    recipient_user,
    hospital,
):
    hospital.is_active = False
    hospital.save(update_fields=["is_active"])

    client.force_authenticate(user=recipient_user)

    response = client.post(
        "/api/v1/blood-requests/",
        {
            "hospital": hospital.pk,
            "blood_group": "O+",
            "component": "rbc",
            "requested_volume_ml": 300,
            "required_by": (
                timezone.localdate() + timedelta(days=1)
            ).isoformat(),
        },
        format="json",
    )

    assert response.status_code == 400


@pytest.mark.django_db
def test_staff_can_approve_request(
    client,
    staff_user,
    blood_request,
):
    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/approve/"
    )

    assert response.status_code == 200

    blood_request.refresh_from_db()

    assert blood_request.status == BloodRequestStatus.APPROVED
    assert blood_request.reviewed_by == staff_user
    assert blood_request.reviewed_at is not None

    assert BloodRequestEvent.objects.filter(
        blood_request=blood_request,
        action="approved",
    ).exists()


@pytest.mark.django_db
def test_recipient_cannot_approve_request(
    client,
    recipient_user,
    blood_request,
):
    client.force_authenticate(user=recipient_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/approve/"
    )

    assert response.status_code == 403


@pytest.mark.django_db
def test_cannot_approve_already_approved_request(
    client,
    staff_user,
    blood_request,
):
    blood_request.status = BloodRequestStatus.APPROVED
    blood_request.save(update_fields=["status"])

    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/approve/"
    )

    assert response.status_code == 400


@pytest.mark.django_db
def test_staff_can_reject_request(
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

    blood_request.refresh_from_db()

    assert blood_request.status == BloodRequestStatus.REJECTED
    assert blood_request.rejection_reason == (
        "No matching stock available."
    )


@pytest.mark.django_db
def test_rejection_requires_reason(
    client,
    staff_user,
    blood_request,
):
    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/reject/",
        {"reason": ""},
        format="json",
    )

    assert response.status_code == 400


@pytest.mark.django_db
def test_recipient_can_cancel_own_pending_request(
    client,
    recipient_user,
    blood_request,
):
    client.force_authenticate(user=recipient_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/cancel/"
    )

    assert response.status_code == 200

    blood_request.refresh_from_db()

    assert blood_request.status == BloodRequestStatus.CANCELLED


@pytest.mark.django_db
def test_recipient_cannot_cancel_another_users_request(
    client,
    another_recipient,
    blood_request,
):
    client.force_authenticate(user=another_recipient)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/cancel/"
    )

    assert response.status_code == 400

    blood_request.refresh_from_db()
    assert blood_request.status == BloodRequestStatus.PENDING


@pytest.mark.django_db
def test_approved_request_cannot_be_cancelled(
    client,
    recipient_user,
    blood_request,
):
    blood_request.status = BloodRequestStatus.APPROVED
    blood_request.save(update_fields=["status"])

    client.force_authenticate(user=recipient_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/cancel/"
    )

    assert response.status_code == 400


@pytest.mark.django_db
def test_fulfil_requires_approved_status(
    client,
    staff_user,
    blood_request,
):
    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/fulfil/"
    )

    assert response.status_code == 400


@pytest.mark.django_db
def test_fifo_fulfilment_uses_earliest_expiry_first(
    client,
    staff_user,
    blood_request,
):
    today = timezone.localdate()

    later_expiry_unit = create_unit(
        staff_user=staff_user,
        expires_in_days=25,
    )
    earlier_expiry_unit = create_unit(
        staff_user=staff_user,
        expires_in_days=5,
    )

    blood_request.status = BloodRequestStatus.APPROVED
    blood_request.save(update_fields=["status"])

    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/fulfil/"
    )

    assert response.status_code == 200

    blood_request.refresh_from_db()
    earlier_expiry_unit.refresh_from_db()
    later_expiry_unit.refresh_from_db()

    assert blood_request.status == BloodRequestStatus.FULFILLED
    assert blood_request.fulfilled_volume_ml == 600

    assert earlier_expiry_unit.status == BloodUnitStatus.USED
    assert later_expiry_unit.status == BloodUnitStatus.USED

    allocations = list(
        BloodRequestAllocation.objects
        .filter(blood_request=blood_request)
        .select_related("blood_unit")
        .order_by("created_at", "id")
    )

    assert len(allocations) == 2
    assert allocations[0].blood_unit_id == earlier_expiry_unit.pk


@pytest.mark.django_db
def test_partial_fulfilment_when_stock_is_insufficient(
    client,
    staff_user,
    blood_request,
):
    create_unit(
        staff_user=staff_user,
        volume_ml=300,
    )

    blood_request.status = BloodRequestStatus.APPROVED
    blood_request.save(update_fields=["status"])

    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/fulfil/"
    )

    assert response.status_code == 200

    blood_request.refresh_from_db()

    assert (
        blood_request.status
        == BloodRequestStatus.PARTIALLY_FULFILLED
    )
    assert blood_request.fulfilled_volume_ml == 300


@pytest.mark.django_db
def test_partial_request_can_be_fulfilled_later(
    client,
    staff_user,
    blood_request,
):
    create_unit(
        staff_user=staff_user,
        volume_ml=300,
    )

    blood_request.status = BloodRequestStatus.APPROVED
    blood_request.save(update_fields=["status"])

    client.force_authenticate(user=staff_user)

    first_response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/fulfil/"
    )

    assert first_response.status_code == 200

    create_unit(
        staff_user=staff_user,
        volume_ml=300,
        expires_in_days=30,
    )

    second_response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/fulfil/"
    )

    assert second_response.status_code == 200

    blood_request.refresh_from_db()

    assert blood_request.status == BloodRequestStatus.FULFILLED
    assert blood_request.fulfilled_volume_ml == 600


@pytest.mark.django_db
def test_expired_units_are_not_allocated(
    client,
    staff_user,
    blood_request,
):
    today = timezone.localdate()

    expired_unit = BloodUnit.objects.create(
        blood_group="O+",
        component="rbc",
        volume_ml=300,
        collected_on=today - timedelta(days=50),
        expires_on=today - timedelta(days=1),
        status=BloodUnitStatus.AVAILABLE,
        created_by=staff_user,
    )

    blood_request.status = BloodRequestStatus.APPROVED
    blood_request.save(update_fields=["status"])

    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/fulfil/"
    )

    assert response.status_code == 400

    expired_unit.refresh_from_db()
    blood_request.refresh_from_db()

    assert expired_unit.status == BloodUnitStatus.AVAILABLE
    assert blood_request.fulfilled_volume_ml == 0
    assert BloodRequestAllocation.objects.count() == 0


@pytest.mark.django_db
def test_fulfilment_requires_exact_blood_group_and_component(
    client,
    staff_user,
    blood_request,
):
    create_unit(
        staff_user=staff_user,
        blood_group="A+",
        component="rbc",
    )
    create_unit(
        staff_user=staff_user,
        blood_group="O+",
        component="plasma",
    )

    blood_request.status = BloodRequestStatus.APPROVED
    blood_request.save(update_fields=["status"])

    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/fulfil/"
    )

    assert response.status_code == 400
    assert BloodRequestAllocation.objects.count() == 0


@pytest.mark.django_db
def test_unit_larger_than_remaining_volume_is_not_allocated(
    client,
    staff_user,
    blood_request,
):
    # A 700 ml unit cannot be used to satisfy a 600 ml request.
    create_unit(
        staff_user=staff_user,
        volume_ml=700,
    )

    blood_request.status = BloodRequestStatus.APPROVED
    blood_request.save(update_fields=["status"])

    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/fulfil/"
    )

    assert response.status_code == 400
    assert BloodRequestAllocation.objects.count() == 0


@pytest.mark.django_db
def test_unit_cannot_be_allocated_twice(
    client,
    staff_user,
    blood_request,
    recipient_user,
    hospital,
):
    unit = create_unit(staff_user=staff_user)

    blood_request.status = BloodRequestStatus.APPROVED
    blood_request.save(update_fields=["status"])

    client.force_authenticate(user=staff_user)

    first_response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/fulfil/"
    )

    assert first_response.status_code == 200

    second_request = BloodRequest.objects.create(
        requested_by=recipient_user,
        hospital=hospital,
        blood_group="O+",
        component="rbc",
        requested_volume_ml=300,
        required_by=timezone.localdate() + timedelta(days=2),
        status=BloodRequestStatus.APPROVED,
    )

    second_response = client.post(
        f"/api/v1/blood-requests/{second_request.pk}/fulfil/"
    )

    assert second_response.status_code == 400

    unit.refresh_from_db()
    assert unit.status == BloodUnitStatus.USED
    assert BloodRequestAllocation.objects.filter(
        blood_unit=unit
    ).count() == 1


@pytest.mark.django_db
def test_fulfilment_creates_audit_event(
    client,
    staff_user,
    blood_request,
):
    create_unit(staff_user=staff_user, volume_ml=600)

    blood_request.status = BloodRequestStatus.APPROVED
    blood_request.save(update_fields=["status"])

    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/fulfil/"
    )

    assert response.status_code == 200

    assert BloodRequestEvent.objects.filter(
        blood_request=blood_request,
        action="fulfilled",
        actor=staff_user,
    ).exists()
    
    
@pytest.mark.django_db
def test_rbc_request_can_use_compatible_donor_group(
    client,
    staff_user,
    blood_request,
):
    # O+ recipient can receive RBC from O- donor.
    compatible_unit = create_unit(
        staff_user=staff_user,
        blood_group="O-",
        volume_ml=600,
    )

    blood_request.status = BloodRequestStatus.APPROVED
    blood_request.save(update_fields=["status"])

    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/fulfil/"
    )

    assert response.status_code == 200

    blood_request.refresh_from_db()
    compatible_unit.refresh_from_db()

    assert blood_request.status == BloodRequestStatus.FULFILLED
    assert compatible_unit.status == BloodUnitStatus.USED

    allocation = BloodRequestAllocation.objects.get(
        blood_request=blood_request
    )
    assert allocation.blood_unit == compatible_unit


@pytest.mark.django_db
def test_exact_blood_group_is_prioritized_over_compatible_group(
    client,
    staff_user,
    blood_request,
):
    # O- expires earlier, but exact O+ match must be allocated first.
    compatible_unit = create_unit(
        staff_user=staff_user,
        blood_group="O-",
        volume_ml=300,
        expires_in_days=2,
    )

    exact_unit = create_unit(
        staff_user=staff_user,
        blood_group="O+",
        volume_ml=300,
        expires_in_days=20,
    )

    blood_request.status = BloodRequestStatus.APPROVED
    blood_request.save(update_fields=["status"])

    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{blood_request.pk}/fulfil/"
    )

    assert response.status_code == 200

    allocations = list(
        BloodRequestAllocation.objects
        .filter(blood_request=blood_request)
        .order_by("created_at", "id")
    )

    assert len(allocations) == 2
    assert allocations[0].blood_unit == exact_unit
    assert allocations[1].blood_unit == compatible_unit


@pytest.mark.django_db
def test_plasma_request_requires_exact_blood_group(
    client,
    staff_user,
    recipient_user,
    hospital,
):
    request = BloodRequest.objects.create(
        requested_by=recipient_user,
        hospital=hospital,
        blood_group="O+",
        component="plasma",
        requested_volume_ml=300,
        required_by=timezone.localdate() + timedelta(days=2),
        status=BloodRequestStatus.APPROVED,
    )

    # RBC compatibility must not be applied to plasma.
    create_unit(
        staff_user=staff_user,
        blood_group="AB+",
        component="plasma",
        volume_ml=300,
    )

    client.force_authenticate(user=staff_user)

    response = client.post(
        f"/api/v1/blood-requests/{request.pk}/fulfil/"
    )

    assert response.status_code == 400
    assert BloodRequestAllocation.objects.filter(
        blood_request=request
    ).count() == 0
