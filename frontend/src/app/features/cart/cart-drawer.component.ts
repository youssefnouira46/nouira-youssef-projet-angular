import { Component, HostListener, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { QuantityStepperComponent } from '../../shared/components/quantity-stepper.component';
import { TndPipe } from '../../shared/pipes/tnd.pipe';

@Component({
  selector: 'app-cart-drawer',
  imports: [TndPipe, QuantityStepperComponent, EmptyStateComponent],
  template: `
    <div class="overlay side" (click)="close()"></div>
    <aside class="drawer" role="dialog" aria-modal="true" aria-label="Panier">
      <div class="row between head">
        <h2>Votre panier</h2>
        <button type="button" class="x" (click)="close()" aria-label="Fermer le panier">✕</button>
      </div>

      @if (cart.isEmpty()) {
        <app-empty-state title="Votre panier est vide" message="Ajoutez quelques salades pour commencer." />
      } @else {
        <div class="lines">
          @for (item of cart.items(); track item.salad.id) {
            <div class="line">
              <div>
                <strong>{{ item.salad.name }}</strong>
                <div class="mu small">{{ item.salad.price | tnd }}</div>
              </div>
              <app-quantity-stepper [value]="item.quantity" (valueChange)="cart.setQuantity(item.salad.id, $event)" />
              <button type="button" class="rm" (click)="cart.remove(item.salad.id)" [attr.aria-label]="'Retirer ' + item.salad.name">Retirer</button>
            </div>
          }
        </div>
        <div class="foot">
          <div class="row between"><span>Total</span><span class="price">{{ cart.total() | tnd }}</span></div>
          <button type="button" class="btn full" (click)="checkout()">Commander</button>
        </div>
      }
    </aside>
  `,
  styles: `
    .overlay.side { z-index: 50; display: block; }
    .drawer { position: fixed; top: 0; right: 0; bottom: 0; width: min(420px, 100%); background: var(--card); z-index: 51; padding: 24px; display: flex; flex-direction: column; animation: slide 0.3s; box-shadow: -20px 0 50px #0003; }
    @keyframes slide { from { transform: translateX(100%); } }
    .head { margin-bottom: 10px; }
    .x { width: 36px; height: 36px; padding: 0; background: var(--lime); }
    .lines { flex: 1; overflow-y: auto; }
    .line { display: grid; grid-template-columns: 1fr auto; gap: 8px 12px; align-items: center; padding: 12px 0; border-bottom: 1px dashed var(--ln); }
    .rm { grid-column: 1 / -1; justify-self: start; padding: 0; color: var(--or-text); font-size: 13px; text-decoration: underline; }
    .small { font-size: 13px; }
    .foot { padding-top: 16px; display: grid; gap: 14px; }
    .full { width: 100%; }
  `,
})
export class CartDrawerComponent {
  cart = inject(CartService);
  private router = inject(Router);

  @HostListener('document:keydown.escape')
  close(): void {
    this.cart.drawerOpen.set(false);
  }

  checkout(): void {
    this.close();
    this.router.navigate(['/panier']);
  }
}
