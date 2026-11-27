import { Injectable, computed, signal } from '@angular/core';
import { MAX_QUANTITY } from '../config';
import { CartItem, Salad } from '../models/models';

export const CART_KEY = 'greenbowl.cart';

/** Panier : état dans des Signals, sauvegardé dans localStorage. */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly _items = signal<CartItem[]>(this.restore());

  readonly items = this._items.asReadonly();
  readonly count = computed(() => this._items().reduce((n, i) => n + i.quantity, 0));
  readonly total = computed(() => this._items().reduce((sum, i) => sum + i.salad.price * i.quantity, 0));
  readonly isEmpty = computed(() => this._items().length === 0);

  /** Tiroir du panier (ouvert/fermé). */
  readonly drawerOpen = signal(false);

  add(salad: Salad, quantity = 1): void {
    if (!salad.is_available) return;
    const existing = this._items().find((i) => i.salad.id === salad.id);
    if (existing) {
      this.setQuantity(salad.id, existing.quantity + quantity);
    } else {
      this.update([...this._items(), { salad, quantity: Math.min(quantity, MAX_QUANTITY) }]);
    }
  }

  setQuantity(saladId: number, quantity: number): void {
    const q = Math.min(Math.max(quantity, 1), MAX_QUANTITY);
    this.update(this._items().map((i) => (i.salad.id === saladId ? { ...i, quantity: q } : i)));
  }

  remove(saladId: number): void {
    this.update(this._items().filter((i) => i.salad.id !== saladId));
  }

  clear(): void {
    this.update([]);
  }

  private update(items: CartItem[]): void {
    this._items.set(items);
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      /* stockage indisponible : le panier reste en mémoire */
    }
  }

  private restore(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const data = raw ? JSON.parse(raw) : [];
      return Array.isArray(data) ? data.filter((i) => i?.salad?.id && i.quantity >= 1) : [];
    } catch {
      return [];
    }
  }
}
