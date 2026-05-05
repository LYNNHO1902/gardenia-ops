"""Tests d'authentification et endpoints protégés."""


def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_register_and_login(client):
    # register
    r = client.post(
        "/api/auth/register",
        json={
            "email": "alice@example.com",
            "password": "AlicePass123!",
            "full_name": "Alice Green",
        },
    )
    assert r.status_code == 201, r.text
    data = r.json()
    assert data["email"] == "alice@example.com"
    assert "access_token" in client.cookies

    # /me via cookie posé par register
    me = client.get("/api/auth/me")
    assert me.status_code == 200
    assert me.json()["email"] == "alice@example.com"


def test_duplicate_email_rejected(client):
    client.post(
        "/api/auth/register",
        json={
            "email": "bob@example.com",
            "password": "BobPass123!",
            "full_name": "Bob",
        },
    )
    r = client.post(
        "/api/auth/register",
        json={
            "email": "bob@example.com",
            "password": "BobPass123!",
            "full_name": "Bob",
        },
    )
    assert r.status_code == 409


def test_login_wrong_password(client):
    client.post(
        "/api/auth/register",
        json={
            "email": "carol@example.com",
            "password": "CarolPass123!",
            "full_name": "Carol",
        },
    )
    client.cookies.clear()
    r = client.post("/api/auth/login", json={"email": "carol@example.com", "password": "WrongOne!"})
    assert r.status_code == 401


def test_protected_requires_auth(client):
    client.cookies.clear()
    r = client.get("/api/auth/me")
    assert r.status_code == 401


def test_plants_list_public(client):
    r = client.get("/api/plants")
    assert r.status_code == 200
    assert isinstance(r.json(), list)
