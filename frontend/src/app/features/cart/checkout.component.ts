import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { OrderInput } from '../../core/models/models';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { QuantityStepperComponent } from '../../shared/components/quantity-stepper.component';
import { TndPipe } from '../../shared/pipes/tnd.pipe';
import { PICKUP_MESSAGES, PickupError, pickupTime } from '../../shared/validators/pickup-time.validator';
import { normalizePhone, tunisianPhone } from '../../shared/validators/tunisian-phone.validator';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink, TndPipe, QuantityStepperComponent, EmptyStateComponent],
  template: `
    <div class="container">
      <h1 class="page-title">Mon panier</h1>
      @if (cart.isEmpty()) {
        <app-empty-state title="Votre panier est vide" message="Choisissez vos salades dans le menu.">
          <a routerLink="/menu" class="btn sm">Voir le menu</a>
        </app-empty-state>
      } @else {
        <div class="layout">
          <section class="card pad">
            <h2>Articles</h2>
            @for (item of cart.items(); track item.salad.id) {
              <div class="line">
                <div><strong>{{ item.salad.name }}</strong><div class="mu small">{{ item.salad.price | tnd }}</div></div>
                <app-quantity-stepper [value]="item.quantity" (valueChange)="cart.setQuantity(item.salad.id, $event)" />
                <span class="price sub">{{ item.salad.price * item.quantity | tnd }}</span>
                <button type="button" class="rm" (click)="cart.remove(item.salad.id)">Retirer</button>
              </div>
            }
            <div class="row between total"><span>Total à payer sur place</span><span class="price">{{ cart.total() | tnd }}</span></div>
          </section>

          <form class="card pad" [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <h2>Retrait</h2>

            <label for="customer_name">Nom</label>
            <input id="customer_name" formControlName="customer_name" autocomplete="name" [class.invalid]="show('customer_name')" />
            @if (show('customer_name')) { <p class="error">Indiquez votre nom (2 caractères minimum).</p> }

            <label for="phone">Téléphone</label>
            <input id="phone" formControlName="phone" inputmode="tel" autocomplete="tel" placeholder="22 123 456 ou +216 22 123 456" [class.invalid]="show('phone')" />
            @if (show('phone')) {
              <p class="error">
                @if (form.controls.phone.hasError('required')) { Le téléphone est obligatoire. }
                @else { Numéro tunisien invalide : 8 chiffres commençant par 2, 4, 5 ou 9. }
              </p>
            }

            <label for="pickup_time">Heure de retrait (aujourd’hui ou demain, 11 h – 21 h)</label>
            <input id="pickup_time" type="datetime-local" formControlName="pickup_time" [class.invalid]="show('pickup_time')" />
            @if (show('pickup_time')) { <p class="error">{{ pickupMessage() }}</p> }

            <label for="note">Note (facultatif)</label>
            <textarea id="note" rows="2" formControlName="note" maxlength="500"></textarea>

            <button type="submit" class="btn full" [disabled]="sending()">{{ sending() ? 'Envoi…' : 'Confirmer la commande' }}</button>
            <p class="mu small center">Paiement sur place, au retrait.</p>
          </form>
        </div>
      }
    </div>
  `,
  styles: `
    .layout { display: grid; gap: 22px; grid-template-columns: 1.2fr 1fr; align-items: start; }
    h2 { font-size: 21px; margin-bottom: 8px; }
    .line { display: grid; grid-template-columns: 1fr auto auto; gap: 6px 14px; align-items: center; padding: 12px 0; border-bottom: 1px dashed var(--ln); }
    .sub { font-size: 16px; min-width: 100px; text-align: right; }
    .rm { grid-column: 1 / -1; justify-self: start; padding: 0; color: var(--or-text); font-size: 13px; text-decoration: underline; }
    .total { padding-top: 16px; font-weight: 600; }
    .small { font-size: 13px; }
    .center { text-align: center; margin-bottom: 0; }
    .full { width: 100%; margin-top: 22px; }
    @media (max-width: 820px) { .layout { grid-template-columns: 1fr; } }
  `,
})
export class CheckoutComponent {
  cart = inject(CartService);
  private orders = inject(OrderService);
  private router = inject(Router);
  private fb = inject(FormBuilder).nonNullable;

  sending = signal(false);
  private submitted = signal(false);

  form = this.fb.group({
    customer_name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    phone: ['', [Validators.required, tunisianPhone()]],
    pickup_time: ['', [Validators.required, pickupTime()]],
    note: [''],
  });

  readonly canSubmit = computed(() => !this.cart.isEmpty() && !this.sending());

  show(name: 'customer_name' | 'phone' | 'pickup_time'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty || this.submitted());
  }

  pickupMessage(): string {
    const c = this.form.controls.pickup_time;
    if (c.hasError('required')) return 'Choisissez une heure de retrait.';
    return PICKUP_MESSAGES[(c.getError('pickupTime') as PickupError) ?? 'invalid'];
  }

  submit(): void {
    this.submitted.set(true);
    if (this.form.invalid || !this.canSubmit()) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const order: OrderInput = {
      customer_name: v.customer_name.trim(),
      phone: normalizePhone(v.phone),
      pickup_time: v.pickup_time, // heure locale (Africa/Tunis côté serveur)
      note: v.note.trim() || null,
      lines: this.cart.items().map((i) => ({ salad_id: i.salad.id, quantity: i.quantity })),
    };
    this.sending.set(true);
    this.orders.create(order).subscribe({
      next: (created) => {
        this.cart.clear();
        this.sending.set(false);
        this.router.navigate(['/commande/confirmation'], { state: { order: created } });
      },
      error: () => this.sending.set(false), // le message est affiché par l'intercepteur
    });
  }
}
