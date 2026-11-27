import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORY_LABELS, Salad } from '../../core/models/models';
import { SaladService } from '../../core/services/salad.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { TndPipe } from '../../shared/pipes/tnd.pipe';

@Component({
  selector: 'app-salads-admin',
  imports: [RouterLink, TndPipe, ConfirmDialogComponent, EmptyStateComponent],
  template: `
    <div class="container">
      <div class="row between head">
        <h1 class="page-title">Gestion des salades</h1>
        <a routerLink="/admin/salades/nouveau" class="btn">Nouvelle salade</a>
      </div>

      @if (service.loading() && !service.loaded()) {
        <div class="skeleton table-skel"></div>
      } @else if (service.salads().length === 0) {
        <app-empty-state title="Aucune salade" message="Ajoutez votre première salade au menu." />
      } @else {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nom</th><th>Catégorie</th><th>Prix</th><th>Calories</th><th>Disponible</th><th><span class="sr">Actions</span></th></tr></thead>
            <tbody>
              @for (s of service.salads(); track s.id) {
                <tr>
                  <td><strong>{{ s.name }}</strong></td>
                  <td>{{ categories[s.category] }}</td>
                  <td>{{ s.price | tnd }}</td>
                  <td>{{ s.calories }} kcal</td>
                  <td>
                    <button type="button" class="chip sm" [class.on]="s.is_available" (click)="toggle(s)" [attr.aria-label]="'Basculer la disponibilité de ' + s.name">
                      {{ s.is_available ? 'Oui' : 'Non' }}
                    </button>
                  </td>
                  <td><div class="actions">
                    <a class="btn outline sm" [routerLink]="['/admin/salades', s.id, 'modifier']">Modifier</a>
                    <button type="button" class="btn danger sm" (click)="toDelete.set(s)">Supprimer</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (toDelete(); as s) {
      <app-confirm-dialog title="Supprimer cette salade ?" [message]="'« ' + s.name + ' » sera retirée du menu. Si elle figure dans des commandes, rendez-la plutôt indisponible.'"
        confirmLabel="Supprimer" (confirmed)="remove(s)" (cancelled)="toDelete.set(null)" />
    }
  `,
  styles: `
    .head { margin-bottom: 18px; }
    .head .page-title { margin: 28px 0 0; }
    .table-skel { height: 300px; }
    .chip.sm { padding: 4px 14px; font-size: 14px; }
    .actions { display: flex; gap: 8px; justify-content: flex-end; white-space: nowrap; }
    .sr { position: absolute; left: -9999px; }
  `,
})
export class SaladsAdminComponent implements OnInit {
  service = inject(SaladService);
  private toast = inject(ToastService);

  categories = CATEGORY_LABELS;
  toDelete = signal<Salad | null>(null);

  ngOnInit(): void {
    this.service.load().subscribe({ error: () => undefined });
  }

  toggle(s: Salad): void {
    const { id, created_at, ...input } = s;
    this.service.update(id, { ...input, is_available: !s.is_available }).subscribe({
      next: (u) => this.toast.show(`« ${u.name} » : ${u.is_available ? 'disponible' : 'indisponible'}`),
      error: () => undefined,
    });
  }

  remove(s: Salad): void {
    this.toDelete.set(null);
    this.service.delete(s.id).subscribe({
      next: () => this.toast.show(`« ${s.name} » supprimée`),
      error: () => undefined, // 409 : message affiché par l'intercepteur
    });
  }
}