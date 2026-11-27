import { Component, Input } from '@angular/core';
import { OrderStatus } from '../../core/models/models';
import { StatusLabelPipe } from '../pipes/status-label.pipe';

@Component({
  selector: 'app-status-badge',
  imports: [StatusLabelPipe],
  template: `<span class="badge" [class]="'badge ' + status">{{ status | statusLabel }}</span>`,
  styles: `
    .badge { display: inline-block; font-size: 12px; font-weight: 600; padding: 4px 12px; border-radius: 99px; background: var(--lime); color: var(--ac2); }
    .new { background: #f2683c22; color: #b8431c; }
    .ready { background: var(--ac); color: #fff; }
    .collected { background: var(--lime); color: var(--ac2); }
    .cancelled { background: #e9ebe4; color: #5a6a5f; text-decoration: line-through; }
  `,
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: OrderStatus;
}
