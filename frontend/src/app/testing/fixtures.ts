import { Salad } from '../core/models/models';

export function makeSalad(overrides: Partial<Salad> = {}): Salad {
  return {
    id: 1,
    name: 'César poulet',
    description: 'Laitue, poulet grillé, parmesan.',
    category: 'protein',
    price: 14.5,
    calories: 520,
    image_url: null,
    is_available: true,
    created_at: '2026-01-01T10:00:00Z',
    ...overrides,
  };
}
