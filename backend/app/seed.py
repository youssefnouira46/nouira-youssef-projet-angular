"""Données de démonstration FICTIVES (idempotent : peut être relancé sans doublon)."""
from datetime import datetime, time, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo

from sqlalchemy import select

from .config import settings
from .database import SessionLocal
from .models import Category, Order, OrderLine, OrderStatus, Salad, User
from .security import hash_password

SALADS = [
    ("César poulet", "Laitue romaine, poulet grillé, parmesan, croûtons et sauce césar.", Category.protein, "14.500", 520, True),
    ("Méditerranéenne", "Tomates, concombre, olives, féta et huile d'olive.", Category.classic, "12.000", 380, True),
    ("Thon et avocat", "Thon, avocat, maïs, œuf dur et mesclun.", Category.protein, "15.500", 490, True),
    ("Quinoa végétarienne", "Quinoa, betterave, carotte, pois chiches et graines.", Category.veggie, "13.000", 410, True),
    ("Bowl vegan pois chiches", "Pois chiches rôtis, patate douce, épinards et sauce tahini.", Category.vegan, "12.500", 430, True),
    ("Méchouia", "Poivrons et tomates grillés, ail, huile d'olive et thon.", Category.classic, "9.500", 260, True),
    ("Tabbouleh libanais", "Persil, boulgour, tomates, menthe et citron.", Category.vegan, "10.500", 300, True),
    ("Poulet avocat", "Poulet mariné, avocat, maïs, tomates cerises et riz complet.", Category.protein, "16.000", 560, True),
    ("Chèvre et noix", "Fromage de chèvre, noix, pomme, roquette et miel.", Category.veggie, "13.500", 450, False),
]


def run() -> None:
    tz = ZoneInfo(settings.timezone)
    with SessionLocal() as db:
        if db.scalar(select(User).where(User.email == settings.admin_email)) is None:
            db.add(User(email=settings.admin_email, password_hash=hash_password(settings.admin_password)))

        existing = {s.name for s in db.scalars(select(Salad))}
        for name, desc, cat, price, kcal, available in SALADS:
            if name not in existing:
                db.add(Salad(name=name, description=desc, category=cat, price=Decimal(price), calories=kcal, is_available=available))
        db.commit()

        if db.scalar(select(Order.id).limit(1)) is None:
            by_name = {s.name: s for s in db.scalars(select(Salad))}
            today = datetime.now(tz).date()

            def at(day_offset: int, hh: int, mm: int) -> datetime:
                return datetime.combine(today + timedelta(days=day_offset), time(hh, mm), tzinfo=tz)

            samples = [
                ("Amira Ben Salah", "22123456", at(1, 12, 30), OrderStatus.new, [("César poulet", 1), ("Méchouia", 1)], None),
                ("Sami Hamdi", "55123456", at(1, 13, 0), OrderStatus.ready, [("Méditerranéenne", 2)], "Sans olives, svp."),
                ("Nour Trabelsi", "98123456", at(0, 12, 0), OrderStatus.collected, [("Bowl vegan pois chiches", 1)], None),
            ]
            for cust, phone, pickup, status, items, note in samples:
                order = Order(customer_name=cust, phone=phone, pickup_time=pickup, status=status, note=note, total=Decimal("0"))
                total = Decimal("0")
                for name, qty in items:
                    salad = by_name[name]
                    order.lines.append(OrderLine(salad_id=salad.id, quantity=qty, unit_price=salad.price))
                    total += salad.price * qty
                order.total = total
                db.add(order)
            db.commit()
    print("Seed terminé.")


if __name__ == "__main__":
    run()
