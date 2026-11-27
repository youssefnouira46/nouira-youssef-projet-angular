import { Pipe, PipeTransform } from '@angular/core';
import { OrderStatus } from '../../core/models/models';

export const STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'Nouvelle',
  ready: 'Prête',
  collected: 'Retirée',
  cancelled: 'Annulée',
};

/** new → « Nouvelle », ready → « Prête », ... */
@Pipe({ name: 'statusLabel' })
export class StatusLabelPipe implements PipeTransform {
  transform(status: OrderStatus | string | null | undefined): string {
    return STATUS_LABELS[status as OrderStatus] ?? String(status ?? '');
  }
}
