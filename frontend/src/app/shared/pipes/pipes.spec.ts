import { StatusLabelPipe } from './status-label.pipe';
import { TndPipe } from './tnd.pipe';

describe('TndPipe', () => {
  const pipe = new TndPipe();
  it('formate 12.5 en « 12,500 TND »', () => expect(pipe.transform(12.5)).toBe('12,500 TND'));
  it('formate 0 et les entiers', () => {
    expect(pipe.transform(0)).toBe('0,000 TND');
    expect(pipe.transform(9)).toBe('9,000 TND');
  });
  it('renvoie une chaîne vide si la valeur est absente', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});

describe('StatusLabelPipe', () => {
  const pipe = new StatusLabelPipe();
  it('traduit les statuts', () => {
    expect(pipe.transform('new')).toBe('Nouvelle');
    expect(pipe.transform('ready')).toBe('Prête');
    expect(pipe.transform('collected')).toBe('Retirée');
    expect(pipe.transform('cancelled')).toBe('Annulée');
  });
});
