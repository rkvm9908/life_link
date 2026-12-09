import pytest
from rest_framework.test import APIClient

from apps.accounts.models import Role, User

PASSWORD = "Str0ng-Pass-123"


@pytest.fixture
def client():
    return APIClient()


@pytest.mark.django_db
def test_health(client):
    r = client.get("/api/v1/health/")
    assert r.status_code == 200
    assert r.json()["status"] == "UP"


@pytest.mark.django_db
def test_register_and_login_and_me(client):
    r = client.post(
        "/api/v1/auth/register/",
        {"email": "a@b.com", "full_name": "Arun", "password": PASSWORD, "role": "donor"},
        format="json",
    )
    assert r.status_code == 201
    assert "password" not in r.json()

    r = client.post("/api/v1/auth/login/", {"email": "a@b.com", "password": PASSWORD}, format="json")
    assert r.status_code == 200
    token = r.json()["access"]

    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    r = client.get("/api/v1/auth/me/")
    assert r.status_code == 200
    assert r.json()["email"] == "a@b.com"


@pytest.mark.django_db
def test_cannot_self_register_as_admin(client):
    r = client.post(
        "/api/v1/auth/register/",
        {"email": "x@y.com", "full_name": "X", "password": PASSWORD, "role": "admin"},
        format="json",
    )
    assert r.status_code == 400
    assert not User.objects.filter(email="x@y.com").exists()


@pytest.mark.django_db
def test_me_requires_auth(client):
    assert client.get("/api/v1/auth/me/").status_code == 401


@pytest.mark.django_db
def test_role_cannot_be_changed_via_me(client):
    User.objects.create_user("d@d.com", PASSWORD, full_name="D", role=Role.DONOR)
    token = client.post("/api/v1/auth/login/", {"email": "d@d.com", "password": PASSWORD}, format="json").json()["access"]
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    client.patch("/api/v1/auth/me/", {"role": "admin", "full_name": "New"}, format="json")
    u = User.objects.get(email="d@d.com")
    assert u.role == Role.DONOR
    assert u.full_name == "New"
