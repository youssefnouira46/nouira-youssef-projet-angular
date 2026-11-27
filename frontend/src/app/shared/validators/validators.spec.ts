import { FormControl } from '@angular/forms';
import { pickupTime } from './pickup-time.validator';
import { tunisianPhone } from './tunisian-phone.validator';

describe('tunisianPhone', () => {
  const validate = (v: string) => tunisianPhone()(new FormControl(v));

  it.each(['22123456', '41234567', '55123456', '98123456', '+216 22 123 456', '+21622123456'])('accepte %s', (v) => {
    expect(validate(v)).toBeNull();
  });
  it.each(['12345678', '2212345', '221234567', 'abcdefgh', '32123456'])('refuse %s', (v) => {
    expect(validate(v)).toEqual({ tunisianPhone: true });
  });
  it('laisse « required » gérer le champ vide', () => expect(validate('')).toBeNull());
});

describe('pickupTime', () => {
  const now = () => new Date(2026, 5, 10, 12, 0); // 10 juin 2026, 12:00 (heure locale)
  const validate = (v: string) => pickupTime(now)(new FormControl(v));

  it('accepte une heure valide aujourd’hui et demain', () => {
    expect(validate('2026-06-10T12:30')).toBeNull();
    expect(validate('2026-06-11T11:00')).toBeNull();
    expect(validate('2026-06-11T21:00')).toBeNull();
  });
  it('refuse moins de 20 minutes', () => expect(validate('2026-06-10T12:10')).toEqual({ pickupTime: 'tooSoon' }));
  it('refuse le passé', () => expect(validate('2026-06-10T09:00')).toEqual({ pickupTime: 'tooSoon' }));
  it('refuse après-demain', () => expect(validate('2026-06-12T12:00')).toEqual({ pickupTime: 'wrongDay' }));
  it('refuse hors horaires', () => {
    expect(validate('2026-06-11T10:30')).toEqual({ pickupTime: 'closed' });
    expect(validate('2026-06-11T21:30')).toEqual({ pickupTime: 'closed' });
  });
  it('laisse « required » gérer le champ vide', () => expect(validate('')).toBeNull());
});
