import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { finalize, tap } from 'rxjs';
import { API_URL } from '../config';
import { Order, OrderInput, OrderStatus } from '../models/models';

/** CRUD des commandes + état partagé (Signals) pour l'espace admin. */
@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private url = `${API_URL}/orders`;

  readonly orders = signal<Order[]>([]);
  readonly loading = signal(false);

  create(input: OrderInput) {
    return this.http.post<Order>(this.url, input);
  }

  load(status?: OrderStatus) {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    this.loading.set(true);
    return this.http.get<Order[]>(this.url, { params }).pipe(
      tap((list) => this.orders.set(list)),
      finalize(() => this.loading.set(false)),
    );
  }

  get(id: number) {
    return this.http.get<Order>(`${this.url}/${id}`);
  }

  updateStatus(id: number, status: OrderStatus) {
    return this.http
      .patch<Order>(`${this.url}/${id}/status`, { status })
      .pipe(tap((o) => this.orders.update((l) => l.map((x) => (x.id === id ? o : x)))));
  }

  delete(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(tap(() => this.orders.update((l) => l.filter((x) => x.id !== id))));
  }
}
