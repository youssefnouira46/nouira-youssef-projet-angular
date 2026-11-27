import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Order, OrderStatus } from '../../core/models/models';
import { OrderService } from '../../core/services/order.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe';
import { TndPipe } from '../../shared/pipes/tnd.pipe';

/** Prochaines étapes autorisées (miroir de la règle R6 du backend). */
const NEXT: Record<OrderStatus, { status: OrderStatus; label: string }[]> = {
  new: [{ status: 'ready', label: 'Marquer prête' }, { status: 'cancelled', label: 'Annuler' }],
  ready: [{ status: 'collected', label: 'Marquer retirée' }, { status: 'cancelled', label: 'Annuler' }],
  collected: [],
  cancelled: [],
};

@Component({
  selector: 'app-orders-admin',
  imports: [DatePipe, TndPipe, StatusBadgeComponent, StatusLabelPipe, ConfirmDialogComponent, EmptyStateComponent],
  template: `
    <div class="container">
      <h1 class="page-title">Commandes</h1>
      <div class="chips">
        @for (f of filters; track f) {
          <button type="button" class="chip" [class.on]="filter() === f" (click)="setFilter(f)">{{ f === 'all' ? 'Toutes' : (f | statusLabel) }}</button>
        }
      </div>

      @if (service.loading() && service.orders().length === 0) {
        <div class="skeleton table-skel"></div>
      } @else if (service.orders().length === 0) {
        <app-empty-state title="Aucune commande" message="Les nouvelles commandes apparaîtront ici." />
      } @else {
        <div class="table-wrap">
          <table>
            <thead><tr><th>N°</th><th>Client</th><th>Retrait</th><th>Articles</th><th>Total</th><th>Statut</th><th>Actions</th></tr></thead>
            <tbody>
              @for (o of service.orders(); track o.id) {
                <tr>
                  <td>{{ o.id }}</td>
                  <td><strong>{{ o.customer_name }}</strong><div class="mu small">{{ o.phone }}</div>@if (o.note) { <div class="mu small">Note : {{ o.note }}</div> }</td>
                  <td>{{ o.pickup_time | date: 'dd/MM HH:mm' : 'Africa/Tunis' }}</td>
                  <td class="small">@for (l of o.lines; track l.id) { <div>{{ l.quantity }} × {{ l.salad_name }}</div> }</td>
                  <td>{{ o.total | tnd }}</td>
                  <td><app-status-badge [status]="o.status" /></td>
                  <td><div class="actions">
                    @for (n of next(o); track n.status) {
                      <button type="button" class="btn sm" [class.danger]="n.status === 'cancelled'" [class.outline]="n.status === 'cancelled'" (click)="change(o, n.status)">{{ n.label }}</button>
                    }
                    <button type="button" class="btn outline sm" (click)="toDelete.set(o)">Supprimer</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (toDelete(); as o) {
      <app-confirm-dialog title="Supprimer la commande ?" [message]="'La commande n° ' + o.id + ' de ' + o.customer_name + ' sera supprimée définitivement.'"
        confirmLabel="Supprimer" (confirmed)="remove(o)" (cancelled)="toDelete.set(null)" />
    }
  `,
  styles: `
    .chips { margin-top: 14px; }
    .table-skel { height: 300px; }
    .small { font-size: 13px; }
    .actions { display: flex; gap: 6px; flex-wrap: wrap; min-width: 220px; }
  `,
})
export class OrdersAdminComponent implements OnInit {
  service = inject(OrderService);
  private toast = inject(ToastService);

  filters: (OrderStatus | 'all')[] = ['all', 'new', 'ready', 'collected', 'cancelled'];
  filter = signal<OrderStatus | 'all'>('all');
  toDelete = signal<Order | null>(null);

  ngOnInit(): void {
    this.reload();
  }

  next(o: Order) {
    return NEXT[o.status];
  }

  setFilter(f: OrderStatus | 'all'): void {
    this.filter.set(f);
    this.reload();
  }

  private reload(): void {
    const f = this.filter();
    this.service.load(f === 'all' ? undefined : f).subscribe({ error: () => undefined });
  }

  change(o: Order, status: OrderStatus): void {
    this.service.updateStatus(o.id, status).subscribe({
      next: () => {
        this.toast.show(`Commande n° ${o.id} mise à jour`);
        if (this.filter() !== 'all') this.reload(); // la commande sort du filtre courant
      },
      error: () => undefined, // 409 : message affiché par l'intercepteur
    });
  }

  remove(o: Order): void {
    this.toDelete.set(null);
    this.service.delete(o.id).subscribe({ next: () => this.toast.show(`Commande n° ${o.id} supprimée`), error: () => undefined });
  }6
}
