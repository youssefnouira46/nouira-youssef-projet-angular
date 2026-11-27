import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** R4 : 8 chiffres commençant par 2, 4, 5 ou 9 ; préfixe +216 accepté. */
export function normalizePhone(raw: string): string {
  let phone = raw.replace(/[\s.\-]/g, '');
  if (phone.startsWith('+216')) phone = phone.slice(4);
  else if (phone.startsWith('00216')) phone = phone.slice(5);
  return phone;
}

export function tunisianPhone(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (value === null || value === undefined || value === '') return null; // « required » s'en charge
    return /^[2459]\d{7}$/.test(normalizePhone(String(value))) ? null : { tunisianPhone: true };
  };
}
