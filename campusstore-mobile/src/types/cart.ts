import type { Product } from './product';

export type CartItem = {
  product: Product;
  /** How many the shopper selected. Not the pack size, which is product.quantity. */
  count: number;
};
