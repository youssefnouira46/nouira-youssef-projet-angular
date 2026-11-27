import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORY_LABELS, Salad } from '../../core/models/models';
import { TndPipe } from '../pipes/tnd.pipe';

/** Image par défaut : une des illustrations SVG de public/salads/. */
export function saladImage(salad: Pick<Salad, 'id' | 'image_url'>): string {
  return salad.image_url || `/salads/bowl-${(salad.id % 6) + 1}.svg`;
}

@Component({
  selector: 'app-salad-card',
  imports: [RouterLink, TndPipe],
  template: `
    <article class="card hoverable salad-card" [class.unavailable]="!salad.is_available">
      <a [routerLink]="['/menu', salad.id]" class="img-link" [attr.aria-label]="'Voir ' + salad.name">
        <img class="salad-img" [src]="imageSrc" [alt]="salad.name" loading="lazy" />
        @if (!salad.is_available) {
          <span class="badge-corner">Indisponible</span>
        }
      </a>
      <div class="pad">
        <div class="row between">
          <span class="tag">{{ categoryLabel }}</span>
          <span class="mu small">{{ salad.calories }} kcal</span>
        </div>
        <h3 class="salad-name"><a [routerLink]="['/menu', salad.id]">{{ salad.name }}</a></h3>
        <p class="mu desc">{{ salad.description }}</p>
        <div class="row between">
          <span class="price">{{ salad.price | tnd }}</span>
          <button type="button" class="btn sm" [disabled]="!salad.is_available" (click)="add.emit(salad)">Ajouter</button>
        </div>
      </div>
    </article>
  `,
  styles: `
    .img-link { position: relative; display: block; }
    .salad-img { display: block; width: 100%; height: 190px; object-fit: cover; background: var(--lime); }
    .badge-corner { position: absolute; top: 12px; left: 12px; background: var(--or); color: #fff; font-size: 12px; font-weight: 600; padding: 4px 12px; border-radius: 99px; }
    .salad-card.unavailable .salad-img { filter: grayscale(.7); opacity: .7; }
    .salad-name { font-size: 19px; margin: 10px 0 4px; }
    .salad-name a { color: inherit; text-decoration: none; }
    .salad-name a:hover { color: var(--ac2); }
    .desc { margin: 0 0 14px; font-size: 14px; min-height: 42px; }
    .small { font-size: 13px; }
  `,
})
export class SaladCardComponent {
  @Input({ required: true }) salad!: Salad;
  @Output() add = new EventEmitter<Salad>();

  get imageSrc(): string {
    return saladImage(this.salad);
  }

  get categoryLabel(): string {
    return CATEGORY_LABELS[this.salad.category];
  }
}
