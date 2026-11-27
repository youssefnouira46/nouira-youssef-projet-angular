"""Logique métier des commandes : règles R1 à R6."""
import re
from datetime import datetime, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..errors import BusinessRuleError, ConflictError, NotFoundError
from ..models import Order, OrderLine, OrderStatus, Salad
from ..schemas import OrderIn

TZ = ZoneInfo(settings.timezone)
PHONE_RE = re.compile(r"^[2459]\d{7}$")

# R6 : transitions autorisées
TRANSITIONS: dict[OrderStatus, set[OrderStatus]] = {
    OrderStatus.new: {OrderStatus.ready, OrderStatus.cancelled},
    OrderStatus.ready: {OrderStatus.collected, OrderStatus.cancelled},
    OrderStatus.collected: set(),
    OrderStatus.cancelled: set(),
}


def normalize_phone(raw: str) -> str:
    """R4 : 8 chiffres commençant par 2, 4, 5 ou 9 ; préfixe +216 accepté."""
    phone = re.sub(r"[\s.\-]", "", raw)
    for prefix in ("+216", "00216"):
        if phone.startswith(prefix):
            phone = phone[len(prefix):]
    if not PHONE_RE.match(phone):
        raise BusinessRuleError("Téléphone invalide : 8 chiffres commençant par 2, 4, 5 ou 9 (préfixe +216 accepté).")
    return phone


def check_pickup_time(pickup: datetime, now: datetime | None = None) -> datetime:
    """R3 : >= 20 min dans le futur, dans les horaires d'ouverture, aujourd'hui ou demain."""
    now = (now or datetime.now(TZ)).astimezone(TZ)
    local = pickup.replace(tzinfo=TZ) if pickup.tzinfo is None else pickup.astimezone(TZ)

    if local < now + timedelta(minutes=settings.min_lead_minutes):
        raise BusinessRuleError(f"Le retrait doit avoir lieu au moins {settings.min_lead_minutes} minutes après maintenant.")
    if local.date() not in (now.date(), now.date() + timedelta(days=1)):
        raise BusinessRuleError("Le retrait est possible uniquement aujourd'hui ou demain.")
    minutes = local.hour * 60 + local.minute
    if not (settings.open_hour * 60 <= minutes <= settings.close_hour * 60):
        raise BusinessRuleError(f"Le retrait doit avoir lieu entre {settings.open_hour} h et {settings.close_hour} h.")
    return local


def create_order(db: Session, data: OrderIn, now: datetime | None = None) -> Order:
    phone = normalize_phone(data.phone)
    pickup = check_pickup_time(data.pickup_time, now)

    # Regroupe les lignes d'une même salade (quantité totale <= 10)
    quantities: dict[int, int] = {}
    for line in data.lines:
        quantities[line.salad_id] = quantities.get(line.salad_id, 0) + line.quantity

    order = Order(customer_name=data.customer_name.strip(), phone=phone, pickup_time=pickup, note=data.note or None)
    total = Decimal("0")
    for salad_id, qty in quantities.items():
        if qty > 10:
            raise BusinessRuleError("La quantité par salade ne peut pas dépasser 10.")
        salad = db.get(Salad, salad_id)
        if salad is None:
            raise BusinessRuleError(f"La salade {salad_id} n'existe pas.")
        if not salad.is_available:  # R1
            raise BusinessRuleError(f"« {salad.name} » n'est pas disponible actuellement.")
        # R5 : prix lu côté serveur et figé dans la ligne
        order.lines.append(OrderLine(salad_id=salad.id, quantity=qty, unit_price=salad.price))
        total += salad.price * qty
    order.total = total.quantize(Decimal("0.001"))
    db.add(order)
    db.commit()
    return order


def list_orders(db: Session, status: OrderStatus | None) -> list[Order]:
    stmt = select(Order).order_by(Order.created_at.desc(), Order.id.desc())
    if status:
        stmt = stmt.where(Order.status == status)
    return list(db.scalars(stmt))


def get_order(db: Session, order_id: int) -> Order:
    order = db.get(Order, order_id)
    if order is None:
        raise NotFoundError("Commande introuvable.")
    return order


def change_status(db: Session, order_id: int, new_status: OrderStatus) -> Order:
    order = get_order(db, order_id)
    if new_status not in TRANSITIONS[order.status]:
        raise ConflictError(f"Transition interdite : {order.status.value} → {new_status.value}.")
    order.status = new_status
    db.commit()
    return order


def delete_order(db: Session, order_id: int) -> None:
    db.delete(get_order(db, order_id))
    db.commit()
