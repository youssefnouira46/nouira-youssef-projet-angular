import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-quantity-stepper',
  template: `
    <div class="stepper">
      <button type="button" class="step" [disabled]="value <= min" (click)="valueChange.emit(value - 1)" aria-label="Diminuer la quantité">−</button>
      <span class="val" aria-live="polite">{{ value }}</span>
      <button type="button" class="step" [disabled]="value >= max" (click)="valueChange.emit(value + 1)" aria-label="Augmenter la quantité">+</button>
    </div>
  `,
  styles: `
    .stepper { display: inline-flex; align-items: center; gap: 8px; }
    .step { background: var(--lime); width: 32px; height: 32px; padding: 0; font-size: 18px; line-height: 1; }
    .step:hover:not(:disabled) { background: var(--ac); color: #fff; }
    .step:disabled { opacity: .35; cursor: default; }
    .val { min-width: 22px; text-align: center; font-weight: 600; }
  `,
})
export class QuantityStepperComponent {
  @Input() value = 1;
  @Input() min = 1;
  @Input() max = 10;
  @Output() valueChange = new EventEmitter<number>();
}
