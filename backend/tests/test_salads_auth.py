SALAD = {"name": "Nouvelle", "description": "Test", "category": "vegan", "price": 11.25, "calories": 300, "is_available": True}


def test_login_ok_and_me(client, auth):
    assert client.get("/api/auth/me", headers=auth).json()["email"] == "admin@test.tn"


def test_login_wrong_password_401(client):
    assert client.post("/api/auth/login", json={"email": "admin@test.tn", "password": "x"}).status_code == 401


def test_salad_crud(client, auth):
    created = client.post("/api/salads", headers=auth, json=SALAD)
    assert created.status_code == 201
    sid = created.json()["id"]
    assert created.json()["price"] == 11.25

    assert client.get(f"/api/salads/{sid}").status_code == 200
    updated = client.put(f"/api/salads/{sid}", headers=auth, json={**SALAD, "price": 12, "is_available": False})
    assert updated.status_code == 200 and updated.json()["is_available"] is False
    assert client.delete(f"/api/salads/{sid}", headers=auth).status_code == 204
    assert client.get(f"/api/salads/{sid}").status_code == 404


def test_salad_filters(client):
    assert len(client.get("/api/salads").json()) == 2
    assert [s["name"] for s in client.get("/api/salads?available=true").json()] == ["César"]
    assert [s["name"] for s in client.get("/api/salads?category=veggie").json()] == ["Chèvre"]
    assert [s["name"] for s in client.get("/api/salads?search=cés").json()] == ["César"]


def test_salad_validation_and_duplicates(client, auth):
    assert client.post("/api/salads", headers=auth, json={**SALAD, "price": -1}).status_code == 422
    assert client.post("/api/salads", headers=auth, json={**SALAD, "category": "pizza"}).status_code == 422
    assert client.post("/api/salads", headers=auth, json={**SALAD, "name": "César"}).status_code == 409
    assert client.put("/api/salads/999", headers=auth, json=SALAD).status_code == 404


def test_delete_ordered_salad_409(client, auth, make_order):
    assert client.post("/api/orders", json=make_order()).status_code == 201
    r = client.delete("/api/salads/1", headers=auth)
    assert r.status_code == 409
    assert client.get("/api/salads/1").status_code == 200


def test_swagger_available(client):
    assert client.get("/swagger").status_code == 200
    assert "/api/orders" in client.get("/api/openapi.json").json()["paths"]
