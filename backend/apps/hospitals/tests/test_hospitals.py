
import pytest
from rest_framework.test import APIClient

from apps.accounts.models import Role, User
from apps.hospitals.models import Hospital


@pytest.fixture
def client():
    return APIClient()


@pytest.fixture
def staff_user(db):
    return User.objects.create_user(
        email="staff@lifelink.test",
        password="Strong-Pass-123",
        full_name="Staff User",
        role=Role.STAFF,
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
def recipient_user(db):
    return User.objects.create_user(
        email="recipient@lifelink.test",
        password="Strong-Pass-123",
        full_name="Recipient User",
        role=Role.RECIPIENT,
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
def hospital(db):
    return Hospital.objects.create(
        name="City Blood Centre",
        address="Anna Salai",
        city="Chennai",
        pincode="600002",
        contact_person="Hospital Manager",
        phone="9876543210",
        email="contact@cityblood.test",
    )


@pytest.mark.django_db
def test_hospitals_requires_authentication(client):
    response = client.get("/api/v1/hospitals/")
    assert response.status_code == 401


@pytest.mark.django_db
def test_donor_cannot_access_hospital_management(client, donor_user):
    client.force_authenticate(user=donor_user)

    response = client.get("/api/v1/hospitals/")
    assert response.status_code == 403


@pytest.mark.django_db
def test_staff_can_create_hospital(client, staff_user):
    client.force_authenticate(user=staff_user)

    response = client.post(
        "/api/v1/hospitals/",
        {
            "name": "Government Blood Bank",
            "address": "Mount Road",
            "city": "Chennai",
            "pincode": "600006",
            "contact_person": "Hospital Manager",
            "phone": "9876543210",
            "email": "contact@example.com",
        },
        format="json",
    )

    assert response.status_code == 201
    assert Hospital.objects.count() == 1

    created = Hospital.objects.get()
    assert created.created_by == staff_user


@pytest.mark.django_db
def test_admin_can_list_hospitals(client, admin_user, hospital):
    client.force_authenticate(user=admin_user)

    response = client.get("/api/v1/hospitals/")

    assert response.status_code == 200
    assert response.data["count"] == 1


@pytest.mark.django_db
def test_staff_can_filter_hospitals_by_city(client, staff_user, hospital):
    client.force_authenticate(user=staff_user)

    response = client.get("/api/v1/hospitals/?city=Chennai")

    assert response.status_code == 200
    assert response.data["count"] == 1


@pytest.mark.django_db
def test_staff_can_deactivate_hospital(client, staff_user, hospital):
    client.force_authenticate(user=staff_user)

    response = client.patch(
        f"/api/v1/hospitals/{hospital.id}/",
        {"is_active": False},
        format="json",
    )

    assert response.status_code == 200

    hospital.refresh_from_db()
    assert hospital.is_active is False


@pytest.mark.django_db
def test_hospital_delete_is_not_available(client, staff_user, hospital):
    client.force_authenticate(user=staff_user)

    response = client.delete(f"/api/v1/hospitals/{hospital.id}/")

    assert response.status_code == 405
    assert Hospital.objects.filter(pk=hospital.pk).exists()


@pytest.mark.django_db
def test_client_cannot_set_created_by(client, staff_user):
    client.force_authenticate(user=staff_user)

    response = client.post(
        "/api/v1/hospitals/",
        {
            "name": "New Blood Bank",
            "address": "Central Road",
            "city": "Chennai",
            "pincode": "600010",
            "phone": "9876543210",
            "created_by": 999999,
        },
        format="json",
    )

    assert response.status_code == 201
    assert Hospital.objects.get().created_by == staff_user


# Hospital directory tests


@pytest.mark.django_db
def test_hospital_directory_requires_authentication(client, hospital):
    response = client.get("/api/v1/hospitals/directory/")

    assert response.status_code == 401


@pytest.mark.django_db
def test_recipient_can_view_active_hospital_directory(
    client,
    recipient_user,
    hospital,
):
    client.force_authenticate(user=recipient_user)

    response = client.get("/api/v1/hospitals/directory/")

    assert response.status_code == 200
    assert response.data["count"] == 1
    assert response.data["results"] == [
        {
            "id": hospital.id,
            "name": "City Blood Centre",
            "city": "Chennai",
        }
    ]


@pytest.mark.django_db
def test_hospital_directory_does_not_expose_contact_details(
    client,
    recipient_user,
    hospital,
):
    client.force_authenticate(user=recipient_user)

    response = client.get("/api/v1/hospitals/directory/")

    assert response.status_code == 200

    hospital_data = response.data["results"][0]

    assert set(hospital_data.keys()) == {"id", "name", "city"}
    assert "phone" not in hospital_data
    assert "email" not in hospital_data
    assert "address" not in hospital_data
    assert "contact_person" not in hospital_data


@pytest.mark.django_db
def test_hospital_directory_excludes_inactive_hospitals(
    client,
    recipient_user,
    hospital,
):
    Hospital.objects.create(
        name="Closed Blood Centre",
        address="Old Road",
        city="Chennai",
        pincode="600010",
        phone="9876543211",
        is_active=False,
    )

    client.force_authenticate(user=recipient_user)

    response = client.get("/api/v1/hospitals/directory/")

    assert response.status_code == 200
    assert response.data["count"] == 1
    assert response.data["results"][0]["id"] == hospital.id


@pytest.mark.django_db
def test_hospital_directory_can_filter_by_city(
    client,
    recipient_user,
    hospital,
):
    Hospital.objects.create(
        name="Madurai Blood Centre",
        address="West Street",
        city="Madurai",
        pincode="625001",
        phone="9876543212",
    )

    client.force_authenticate(user=recipient_user)

    response = client.get(
        "/api/v1/hospitals/directory/?city=Chennai"
    )

    assert response.status_code == 200
    assert response.data["count"] == 1
    assert response.data["results"][0]["city"] == "Chennai"


@pytest.mark.django_db
def test_donor_can_view_minimal_hospital_directory(
    client,
    donor_user,
    hospital,
):
    client.force_authenticate(user=donor_user)

    response = client.get("/api/v1/hospitals/directory/")

    assert response.status_code == 200
    assert response.data["count"] == 1
    assert set(response.data["results"][0].keys()) == {
        "id",
        "name",
        "city",
    }
