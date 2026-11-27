from datetime import datetime
from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, PlainSerializer

from .models import Category, OrderStatus

# Les Decimal sont envoyés au format JSON sous forme de nombres (pas de chaînes).
Money = Annotated[Decimal, PlainSerializer(lambda v: float(v), return_type=float, when_used="json")]


class ErrorOut(BaseModel):
    detail: str = Field(examples=["Salade introuvable."])


class LoginIn(BaseModel):
    email: str = Field(examples=["admin@greenbowl.tn"])
    password: str = Field(examples=["Admin123!"])


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: str


class SaladIn(BaseModel):
    name: str = Field(min_length=2, max_length=100, examples=["César poulet"])
    description: str = Field(default="", max_length=1000)
    category: Category
    price: Decimal = Field(gt=0, max_digits=8, decimal_places=3, examples=[14.5])
    calories: int = Field(ge=0, le=5000, examples=[520])
    image_url: str | None = Field(default=None, max_length=500)
    is_available: bool = True


class SaladOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    description: str
    category: Category
    price: Money
    calories: int
    image_url: str | None
    is_available: bool
    created_at: datetime


class OrderLineIn(BaseModel):
    salad_id: int
    quantity: int = Field(ge=1, le=10, examples=[2])  # R2


class OrderIn(BaseModel):
    customer_name: str = Field(min_length=2, max_length=100, examples=["Amira Ben Salah"])
    phone: str = Field(max_length=20, examples=["22123456"])
    pickup_time: datetime = Field(description="Heure de retrait (fuseau Africa/Tunis si aucun fuseau n'est fourni).")
    note: str | None = Field(default=None, max_length=500)
    lines: list[OrderLineIn] = Field(min_length=1)  # R2


class OrderLineOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    salad_id: int
    salad_name: str
    quantity: int
    unit_price: Money


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    customer_name: str
    phone: str
    pickup_time: datetime
    note: str | None
    status: OrderStatus
    total: Money
    created_at: datetime
    lines: list[OrderLineOut]


class StatusIn(BaseModel):
    status: OrderStatus
