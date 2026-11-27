import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  template: `
    <div class="toasts" aria-live="polite">
      @for (t of toasts.toasts(); track t.id) {
        <div class="toast" [class.error]="t.kind === 'error'" role="status" (click)="toasts.dismiss(t.id)">{{ t.message }}</div>
      }
    </div>
  `,
})
export class ToastComponent {
  toasts = inject(ToastService);
}
