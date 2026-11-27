export type Category = 'classic' | 'protein' | 'veggie' | 'vegan';
export type OrderStatus = 'new' | 'ready' | 'collected' | 'cancelled';

export const CATEGORY_LABELS: Record<Category, string> = {
  classic: 'Classiques',
  protein: 'Protéinées',
  veggie: 'Végétariennes',
  vegan: 'Vegan',
};

export interface Salad {
  id: number;
  name: string;
  description: string;
  category: Category;
  price: number;
  calories: number;
  image_url: string | null;
  is_available: boolean;
  created_at: string;
}

/** Corps envoyé pour créer ou modifier une salade. */
export type SaladInput = Omit<Salad, 'id' | 'created_at'>;

export interface CartItem {
  salad: Salad;
  quantity: number;
}

export interface OrderLine {
  id: number;
  salad_id: number;
  salad_name: string;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: number;
  customer_name: string;
  phone: string;
  pickup_time: string;
  note: string | null;
  status: OrderStatus;
  total: number;
  created_at: string;
  lines: OrderLine[];
}

export interface OrderInput {
  customer_name: string;
  phone: string;
  pickup_time: string;
  note: string | null;
  lines: { salad_id: number; quantity: number }[];
}
