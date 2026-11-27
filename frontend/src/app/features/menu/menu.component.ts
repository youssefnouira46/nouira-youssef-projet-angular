import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category, Salad } from '../../core/models/models';
import { CartService } from '../../core/services/cart.service';
import { SaladService } from '../../core/services/salad.service';
import { ToastService } from '../../core/services/toast.service';
import { CategoryChipsComponent } from '../../shared/components/category-chips.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { SaladCardComponent } from '../../shared/components/salad-card.component';

@Component({
  selector: 'app-menu',
  imports: [SaladCardComponent, CategoryChipsComponent, EmptyStateComponent, RouterLink],
  template: `
    <div class="container">
      <h1 class="page-title">Notre menu</h1>
      <p class="mu">Prix en dinars tunisiens (données de démonstration).</p>

      <div class="chips">
        <app-category-chips [selected]="category()" (selectedChange)="category.set($event)" />
        <input class="search" type="search" placeholder="Rechercher une salade" aria-label="Rechercher une salade" [value]="search()" (input)="onSearch($event)" />
      </div>

      @if (service.loading() && !service.loaded()) {
        <div class="grid">@for (i of [1, 2, 3, 4, 5, 6]; track i) { <div class="skeleton"></div> }</div>
      } @else if (filtered().length === 0) {
        <app-empty-state title="Aucune salade trouvée" message="Essayez une autre catégorie ou un autre mot-clé.">
          <button type="button" class="btn outline sm" (click)="reset()">Réinitialiser les filtres</button>
        </app-empty-state>
      } @else {
        <div class="grid">
          @for (s of filtered(); track s.id) {
            <app-salad-card [salad]="s" (add)="addToCart($event)" />
          }
        </div>
      }
      @if (!service.loading() && service.loaded() && service.salads().length === 0) {
        <p class="mu">Le menu est vide pour le moment. <a routerLink="/">Retour à l’accueil</a></p>
      }
    </div>
  `,
  styles: `.search { max-width: 280px; margin-left: auto; }`,
})
export class MenuComponent implements OnInit {
  service = inject(SaladService);
  private cart = inject(CartService);
  private toast = inject(ToastService);

  category = signal<Category | 'all'>('all');
  search = signal('');

  /** Filtrage côté client (computed) sur la liste chargée. */
  filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    return this.service
      .salads()
      .filter((s) => this.category() === 'all' || s.category === this.category())
      .filter((s) => !term || s.name.toLowerCase().includes(term) || s.description.toLowerCase().includes(term));
  });

  ngOnInit(): void {
    this.service.load().subscribe({ error: () => undefined });
  }

  onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  reset(): void {
    this.category.set('all');
    this.search.set('');
  }

  addToCart(salad: Salad): void {
    this.cart.add(salad);
    this.toast.show(`« ${salad.name} » ajoutée au panier`);
  }
}
