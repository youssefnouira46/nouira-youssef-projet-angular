import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CATEGORY_LABELS, Category } from '../../core/models/models';

@Component({
  selector: 'app-category-chips',
  template: `
    <div class="chips" role="group" aria-label="Filtrer par catégorie">
      @for (c of options; track c.value) {
        <button type="button" class="chip" [class.on]="c.value === selected" [attr.aria-pressed]="c.value === selected" (click)="selectedChange.emit(c.value)">
          {{ c.label }}
        </button>
      }
    </div>
  `,
})
export class CategoryChipsComponent {
  @Input() selected: Category | 'all' = 'all';
  @Output() selectedChange = new EventEmitter<Category | 'all'>();

  readonly options: { value: Category | 'all'; label: string }[] = [
    { value: 'all', label: 'Tout' },
    ...(Object.keys(CATEGORY_LABELS) as Category[]).map((value) => ({ value, label: CATEGORY_LABELS[value] })),
  ];
}
