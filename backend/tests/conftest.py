import os

os.environ["DATABASE_URL"] = "sqlite://"  # base en mémoire pour les tests (avant l'import de l'app)

from datetime import datetime, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.models import Category, Salad, User
from app.security import hash_password

TUNIS = ZoneInfo("Africa/Tunis")


@pytest.fixture()
def db():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine, expire_on_commit=False)()
    session.add(User(email="admin@test.tn", password_hash=hash_password("Secret123!")))
    session.add_all([
        Salad(name="César", description="", category=Category.protein, price=Decimal("14.500"), calories=500, is_available=True),
        Salad(name="Chèvre", description="", category=Category.veggie, price=Decimal("13.500"), calories=450, is_available=False),
    ])
    session.commit()
    yield session
    session.close()


@pytest.fixture()
def client(db):
    app.dependency_overrides[get_db] = lambda: db
    yield TestClient(app)
    app.dependency_overrides.clear()


@pytest.fixture()
def auth(client):
    token = client.post("/api/auth/login", json={"email": "admin@test.tn", "password": "Secret123!"}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def valid_pickup() -> str:
    """Demain à 12 h (heure de Tunis) : toujours valide quelle que soit l'heure d'exécution."""
    tomorrow = datetime.now(TUNIS).date() + timedelta(days=1)
    return datetime(tomorrow.year, tomorrow.month, tomorrow.day, 12, 0).isoformat()


@pytest.fixture()
def make_order(valid_pickup):
    def _make(**overrides):
        body = {"customer_name": "Amira Ben Salah", "phone": "22123456", "pickup_time": valid_pickup,
                "lines": [{"salad_id": 1, "quantity": 2}]}
        body.update(overrides)
        return body
    return _make
