import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { SaladService } from '../../core/services/salad.service';
import { ToastService } from '../../core/services/toast.service';
import { Salad } from '../../core/models/models';
import { SaladCardComponent } from '../../shared/components/salad-card.component';

@Component({
  selector: 'app-home',
  imports: [RouterLink, SaladCardComponent],
  template: `
    <div class="container">
      <section class="hero">
        <div>
          <span class="pill">Bar à salades · Tunis</span>
          <h1>Des salades <em>fraîches</em>, prêtes quand vous l’êtes.</h1>
          <p class="mu lead">Choisissez vos bols, indiquez l’heure de retrait et passez les prendre au comptoir. Pas de compte, paiement sur place.</p>
          <div class="row">
            <a routerLink="/menu" class="btn">Voir le menu</a>
            <a routerLink="/" fragment="comment" class="btn outline">Comment ça marche</a>
          </div>
        </div>
        <div class="hero-art"><img src="/salads/hero.svg" alt="Illustration d’un bol de salade coloré" /></div>
      </section>

      <h2 class="section-title">Nos favorites</h2>
      @if (saladsService.loading() && featured().length === 0) {
        <div class="grid">@for (i of [1, 2, 3]; track i) { <div class="skeleton"></div> }</div>
      } @else {
        <div class="grid">
          @for (s of featured(); track s.id) {
            <app-salad-card [salad]="s" (add)="addToCart($event)" />
          }
        </div>
      }

      <h2 class="section-title" id="comment">Comment ça marche</h2>
      <div class="steps">
        @for (step of steps; track step.title; let i = $index) {
          <div class="card pad step">
            <span class="num">{{ i + 1 }}</span>
            <h3>{{ step.title }}</h3>
            <p class="mu">{{ step.text }}</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    .hero { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 30px; align-items: center; background: var(--lime); border-radius: 36px; padding: 48px; }
    .hero h1 { font-size: clamp(36px, 5.4vw, 64px); line-height: 1.02; margin: 14px 0; }
    .hero h1 em { color: var(--ac); font-style: normal; }
    .pill { display: inline-block; background: var(--card); color: var(--ac2); font-weight: 600; font-size: 13px; padding: 5px 14px; border-radius: 99px; }
    .lead { font-size: 18px; max-width: 46ch; margin: 0 0 24px; }
    .hero-art { background: var(--card); border-radius: 30px; overflow: hidden; transform: rotate(2deg); box-shadow: 0 20px 50px #1f7a4426; }
    .hero-art img { display: block; width: 100%; }
    .section-title { font-size: 28px; margin: 48px 0 20px; scroll-margin-top: 90px; }
    .steps { display: grid; gap: 22px; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
    .num { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: var(--or); color: #fff; font-weight: 800; margin-bottom: 10px; }
    .step h3 { margin-bottom: 4px; }
    @media (max-width: 820px) { .hero { grid-template-columns: 1fr; padding: 28px; } .hero-art { transform: none; } }
  `,
})
export class HomeComponent implements OnInit {
  saladsService = inject(SaladService);
  private cart = inject(CartService);
  private toast = inject(ToastService);

  featured = computed(() => this.saladsService.salads().filter((s) => s.is_available).slice(0, 3));

  steps = [
    { title: 'Choisissez', text: 'Parcourez le menu et ajoutez vos salades au panier.' },
    { title: 'Planifiez', text: 'Indiquez votre nom, votre téléphone et l’heure de retrait.' },
    { title: 'Retirez', text: 'Venez au comptoir et payez sur place. Simple et rapide.' },
  ];

  ngOnInit(): void {
    this.saladsService.load().subscribe({ error: () => undefined });
  }

  addToCart(salad: Salad): void {
    this.cart.add(salad);
    this.toast.show(`« ${salad.name} » ajoutée au panier`);
  }
}
