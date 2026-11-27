import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    <div class="overlay" (click)="cancelled.emit()">
      <div class="modal" role="alertdialog" aria-modal="true" [attr.aria-label]="title" (click)="$event.stopPropagation()">
        <h2>{{ title }}</h2>
        <p class="mu">{{ message }}</p>
        <div class="row end">
          <button type="button" class="btn outline" (click)="cancelled.emit()">Annuler</button>
          <button type="button" class="btn danger" (click)="confirmed.emit()">{{ confirmLabel }}</button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmDialogComponent {
  @Input() title = 'Confirmer';
  @Input() message = '';
  @Input() confirmLabel = 'Confirmer';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.cancelled.emit();
  }
}
