import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { CLOSE_HOUR, MIN_LEAD_MINUTES, OPEN_HOUR } from '../../core/config';

/** Erreurs possibles : tooSoon, wrongDay, closed, invalid. */
export type PickupError = 'tooSoon' | 'wrongDay' | 'closed' | 'invalid';

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/**
 * R3 : au moins 20 min dans le futur, entre 11 h et 21 h, aujourd'hui ou demain.
 * La valeur attendue est celle d'un champ datetime-local ("2026-06-10T12:30").
 * `now` est injectable pour les tests.
 */
export function pickupTime(now: () => Date = () => new Date()): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) return null; // « required » s'en charge
    const pickup = new Date(value);
    if (Number.isNaN(pickup.getTime())) return { pickupTime: 'invalid' satisfies PickupError };

    const current = now();
    if (pickup.getTime() < current.getTime() + MIN_LEAD_MINUTES * 60_000) {
      return { pickupTime: 'tooSoon' satisfies PickupError };
    }
    const dayDiff = Math.round((startOfDay(pickup) - startOfDay(current)) / 86_400_000);
    if (dayDiff < 0 || dayDiff > 1) return { pickupTime: 'wrongDay' satisfies PickupError };

    const minutes = pickup.getHours() * 60 + pickup.getMinutes();
    if (minutes < OPEN_HOUR * 60 || minutes > CLOSE_HOUR * 60) return { pickupTime: 'closed' satisfies PickupError };
    return null;
  };
}

export const PICKUP_MESSAGES: Record<PickupError, string> = {
  tooSoon: `Choisissez une heure au moins ${MIN_LEAD_MINUTES} minutes après maintenant.`,
  wrongDay: 'Le retrait est possible aujourd’hui ou demain uniquement.',
  closed: `Nous sommes ouverts de ${OPEN_HOUR} h à ${CLOSE_HOUR} h.`,
  invalid: 'Date ou heure invalide.',
};
