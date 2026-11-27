from datetime import datetime, timedelta
from decimal import Decimal

import pytest

from app.errors import BusinessRuleError
from app.schemas import OrderIn
from app.services import orders as service
from tests.conftest import TUNIS


# ---------- R1, R2, R4 via l'API ----------
def test_unavailable_salad_refused(client, make_order):
    r = client.post("/api/orders", json=make_order(lines=[{"salad_id": 2, "quantity": 1}]))
    assert r.status_code == 400
    assert "pas disponible" in r.json()["detail"]


@pytest.mark.parametrize("qty", [0, 11, -1])
def test_invalid_quantity_rejected(client, make_order, qty):
    r = client.post("/api/orders", json=make_order(lines=[{"salad_id": 1, "quantity": qty}]))
    assert r.status_code == 422


def test_empty_cart_rejected(client, make_order):
    assert client.post("/api/orders", json=make_order(lines=[])).status_code == 422


@pytest.mark.parametrize("phone", ["12345678", "2212345", "221234567", "abcdefgh", "+21612345678"])
def test_invalid_phone_rejected(client, make_order, phone):
    r = client.post("/api/orders", json=make_order(phone=phone))
    assert r.status_code == 400
    assert "Téléphone" in r.json()["detail"]


def test_phone_with_prefix_accepted(client, make_order):
    r = client.post("/api/orders", json=make_order(phone="+216 22 123 456"))
    assert r.status_code == 201
    assert r.json()["phone"] == "22123456"


# ---------- R3 : heure de retrait (heure « maintenant » injectée) ----------
NOW = datetime(2026, 6, 10, 12, 0, tzinfo=TUNIS)


@pytest.mark.parametrize(
    "pickup",
    [
        datetime(2026, 6, 10, 12, 10),   # moins de 20 min
        datetime(2026, 6, 10, 11, 0),    # dans le passé
        datetime(2026, 6, 11, 22, 0),    # après la fermeture
        datetime(2026, 6, 11, 9, 0),     # avant l'ouverture
        datetime(2026, 6, 12, 12, 0),    # après-demain
    ],
)
def test_pickup_time_rules_violated(pickup):
    with pytest.raises(BusinessRuleError):
        service.check_pickup_time(pickup, NOW)


@pytest.mark.parametrize("pickup", [datetime(2026, 6, 10, 12, 30), datetime(2026, 6, 11, 11, 0), datetime(2026, 6, 11, 21, 0)])
def test_pickup_time_valid(pickup):
    assert service.check_pickup_time(pickup, NOW).tzinfo is not None


def test_pickup_too_soon_through_api(client, make_order):
    soon = (datetime.now(TUNIS) + timedelta(minutes=5)).replace(tzinfo=None).isoformat()
    assert client.post("/api/orders", json=make_order(pickup_time=soon)).status_code == 400


# ---------- R5 : total calculé par le serveur ----------
def test_total_computed_server_side_and_price_frozen(client, db, make_order, auth):
    body = make_order(lines=[{"salad_id": 1, "quantity": 2}])
    body["total"] = 1.0  # tentative de triche : ignorée
    created = client.post("/api/orders", json=body)
    assert created.status_code == 201
    assert created.json()["total"] == 29.0
    assert created.json()["lines"][0]["unit_price"] == 14.5

    # Le prix de la salade change : la ligne conserve l'ancien prix
    client.put("/api/salads/1", headers=auth, json={"name": "César", "description": "", "category": "protein",
                                                    "price": 20, "calories": 500, "is_available": True})
    order = client.get(f"/api/orders/{created.json()['id']}", headers=auth).json()
    assert order["lines"][0]["unit_price"] == 14.5
    assert order["total"] == 29.0


# ---------- R6 : transitions ----------
def _new_order(client, make_order):
    return client.post("/api/orders", json=make_order()).json()["id"]


def test_valid_status_transitions(client, make_order, auth):
    oid = _new_order(client, make_order)
    for status in ("ready", "collected"):
        r = client.patch(f"/api/orders/{oid}/status", headers=auth, json={"status": status})
        assert r.status_code == 200 and r.json()["status"] == status


@pytest.mark.parametrize("first,second", [("new", "collected"), ("cancelled", "ready"), ("ready", "new")])
def test_invalid_status_transition_409(client, make_order, auth, first, second):
    oid = _new_order(client, make_order)
    if first == "cancelled":
        client.patch(f"/api/orders/{oid}/status", headers=auth, json={"status": "cancelled"})
    elif first == "ready":
        client.patch(f"/api/orders/{oid}/status", headers=auth, json={"status": "ready"})
    r = client.patch(f"/api/orders/{oid}/status", headers=auth, json={"status": second})
    assert r.status_code == 409


def test_cancel_from_new_or_ready(client, make_order, auth):
    oid = _new_order(client, make_order)
    assert client.patch(f"/api/orders/{oid}/status", headers=auth, json={"status": "cancelled"}).status_code == 200


# ---------- Droits d'accès, 404, suppression ----------
def test_admin_routes_require_token(client, make_order):
    assert client.get("/api/orders").status_code == 401
    assert client.get("/api/orders/1").status_code == 401
    assert client.patch("/api/orders/1/status", json={"status": "ready"}).status_code == 401
    assert client.delete("/api/orders/1").status_code == 401
    assert client.post("/api/salads", json={}).status_code == 401
    assert client.get("/api/auth/me", headers={"Authorization": "Bearer faux"}).status_code == 401


def test_order_list_filter_get_delete(client, make_order, auth):
    oid = _new_order(client, make_order)
    assert len(client.get("/api/orders", headers=auth).json()) == 1
    assert client.get("/api/orders?status=ready", headers=auth).json() == []
    assert client.get(f"/api/orders/{oid}", headers=auth).status_code == 200
    assert client.get("/api/orders/999", headers=auth).status_code == 404
    assert client.delete(f"/api/orders/{oid}", headers=auth).status_code == 204
    assert client.delete(f"/api/orders/{oid}", headers=auth).status_code == 404
