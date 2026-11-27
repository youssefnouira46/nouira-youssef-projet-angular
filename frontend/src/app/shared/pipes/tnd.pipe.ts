import { Pipe, PipeTransform } from '@angular/core';

/** 12.5 → « 12,500 TND » */
@Pipe({ name: 'tnd' })
export class TndPipe implements PipeTransform {
  transform(value: number | string | null | undefined): string {
    const n = Number(value);
    if (value === null || value === undefined || value === '' || Number.isNaN(n)) return '';
    return `${n.toFixed(3).replace('.', ',')} TND`;
  }
}
