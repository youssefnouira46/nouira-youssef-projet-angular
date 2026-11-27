import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Order } from '../../core/models/models';
import { TndPipe } from '../../shared/pipes/tnd.pipe';

@Component({
  selector: 'app-confirmation',
  imports: [RouterLink, TndPipe, DatePipe],
  template: `
    @if (order) {
      <div class="container">
        <div class="card pad ok">
          <span class="pill">Commande n° {{ order.id }}</span>
          <h1>Merci {{ order.customer_name }} !</h1>
          <p class="mu">Votre commande sera prête le <strong>{{ order.pickup_time | date: 'EEEE d MMMM à HH:mm' : 'Africa/Tunis' : 'fr' }}</strong>. Paiement sur place.</p>
          <div class="lines">
            @for (l of order.lines; track l.id) {
              <div class="row between line"><span>{{ l.quantity }} × {{ l.salad_name }}</span><span>{{ l.unit_price * l.quantity | tnd }}</span></div>
            }
            <div class="row between line total"><span>Total</span><span class="price">{{ order.total | tnd }}</span></div>
          </div>
          <p class="mu small">Conservez cette page ou notez le numéro de commande. Elle ne sera plus affichée si vous la rechargez.</p>
          <a routerLink="/menu" class="btn">Retour au menu</a>
        </div>
      </div>
    }
  `,
  styles: `
    .ok { max-width: 560px; margin: 40px auto 0; padding: 32px; }
    .pill { background: var(--lime); color: var(--ac2); font-weight: 600; font-size: 13px; padding: 5px 14px; border-radius: 99px; }
    h1 { margin: 14px 0 6px; font-size: 34px; }
    .lines { margin: 18px 0; }
    .line { padding: 10px 0; border-bottom: 1px dashed var(--ln); }
    .total { font-weight: 600; border-bottom: 0; }
    .small { font-size: 13px; }
  `,
})
export class ConfirmationComponent implements OnInit {
  private router = inject(Router);
  // Données passées par l'état de navigation (router.navigate(..., { state }))
  order: Order | undefined = (this.router.getCurrentNavigation()?.extras.state?.['order'] ?? history.state?.order) as Order | undefined;

  ngOnInit(): void {
    if (!this.order) this.router.navigate(['/menu'], { replaceUrl: true });
  }
}
