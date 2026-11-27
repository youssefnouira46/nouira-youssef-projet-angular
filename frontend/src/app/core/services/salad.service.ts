import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { finalize, tap } from 'rxjs';
import { API_URL } from '../config';
import { Category, Salad, SaladInput } from '../models/models';

/** CRUD des salades + état partagé (Signals) utilisé par le menu et l'admin. */
@Injectable({ providedIn: 'root' })
export class SaladService {
  private http = inject(HttpClient);
  private url = `${API_URL}/salads`;

  readonly salads = signal<Salad[]>([]);
  readonly loading = signal(false);
  readonly loaded = signal(false);

  load(filters: { category?: Category; search?: string; available?: boolean } = {}) {
    let params = new HttpParams();
    if (filters.category) params = params.set('category', filters.category);
    if (filters.search) params = params.set('search', filters.search);
    if (filters.available !== undefined) params = params.set('available', filters.available);
    this.loading.set(true);
    return this.http.get<Salad[]>(this.url, { params }).pipe(
      tap((list) => {
        this.salads.set(list);
        this.loaded.set(true);
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  get(id: number) {
    return this.http.get<Salad>(`${this.url}/${id}`);
  }

  create(input: SaladInput) {
    return this.http.post<Salad>(this.url, input).pipe(tap((s) => this.salads.update((l) => [...l, s])));
  }

  update(id: number, input: SaladInput) {
    return this.http
      .put<Salad>(`${this.url}/${id}`, input)
      .pipe(tap((s) => this.salads.update((l) => l.map((x) => (x.id === id ? s : x)))));
  }

  delete(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(tap(() => this.salads.update((l) => l.filter((x) => x.id !== id))));
  }
}
