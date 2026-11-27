import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CATEGORY_LABELS, Salad } from '../../core/models/models';
import { CartService } from '../../core/services/cart.service';
import { SaladService } from '../../core/services/salad.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { QuantityStepperComponent } from '../../shared/components/quantity-stepper.component';
import { saladImage } from '../../shared/components/salad-card.component';
import { TndPipe } from '../../shared/pipes/tnd.pipe';

@Component({
  selector: 'app-salad-detail',
  imports: [RouterLink, TndPipe, QuantityStepperComponent, EmptyStateComponent],
  template: `
    <div class="container">
      <a routerLink="/menu" class="back">← Retour au menu</a>
      @if (loading()) {
        <div class="skeleton big"></div>
      } @else if (salad(); as s) {
        <article class="detail card">
          <img [src]="image(s)" [alt]="s.name" class="pic" />
          <div class="pad info">
            <span class="tag">{{ categories[s.category] }}</span>
            <h1>{{ s.name }}</h1>
            <p class="mu">{{ s.description }}</p>
            <p class="mu">{{ s.calories }} kcal</p>
            <div class="price big-price">{{ s.price | tnd }}</div>
            @if (s.is_available) {
              <div class="row">
                <app-quantity-stepper [value]="quantity()" (valueChange)="quantity.set($event)" />
                <button type="button" class="btn" (click)="add(s)">Ajouter au panier</button>
              </div>
            } @else {
              <p class="error">Cette salade est momentanément indisponible.</p>
            }
          </div>
        </article>
      } @else {
        <app-empty-state title="Salade introuvable" message="Cette salade n’existe pas ou n’est plus au menu.">
          <a routerLink="/menu" class="btn sm">Voir le menu</a>
        </app-empty-state>
      }
    </div>
  `,
  styles: `
    .back { display: inline-block; margin: 20px 0 14px; text-decoration: none; font-weight: 600; }
    .detail { display: grid; grid-template-columns: 1fr 1fr; align-items: stretch; }
    .pic { width: 100%; height: 100%; min-height: 280px; object-fit: cover; background: var(--lime); }
    .info { padding: 32px; display: flex; flex-direction: column; gap: 6px; justify-content: center; }
    .info h1 { font-size: 36px; margin: 6px 0; }
    .tag { align-self: flex-start; }
    .big-price { font-size: 30px; margin: 8px 0 14px; }
    .big { height: 360px; }
    @media (max-width: 720px) { .detail { grid-template-columns: 1fr; } }
  `,
})
export class SaladDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private service = inject(SaladService);
  private cart = inject(CartService);
  private toast = inject(ToastService);

  categories = CATEGORY_LABELS;
  salad = signal<Salad | null>(null);
  loading = signal(true);
  quantity = signal(1);

  ngOnInit(): void {
    // Paramètre de route :id (réagit aussi si l'id change sans recréer le composant)
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      this.loading.set(true);
      this.service.get(id).subscribe({
        next: (s) => {
          this.salad.set(s);
          this.loading.set(false);
        },
        error: () => {
          this.salad.set(null);
          this.loading.set(false);
        },
      });
    });
  }

  image(s: Salad): string {
    return saladImage(s);
  }

  add(s: Salad): void {
    this.cart.add(s, this.quantity());
    this.toast.show(`« ${s.name} » ajoutée au panier`);
  }
}
