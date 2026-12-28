import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

// Basket rules as plain functions. Each returns a new array and never edits the one it was given.

/** Adds one unit: a new row the first time, a higher count after that. */
export function addItem(items: CartItem[], product: Product): CartItem[] {
  const exists = items.some((item) => item.product.id === product.id);
  if (!exists) {
    return [...items, { product, count: 1 }];
  }
  return items.map((item) =>
    item.product.id === product.id ? { ...item, count: item.count + 1 } : item,
  );
}

/** Removes one unit. The row disappears at zero, and an unknown id changes nothing. */
export function decrementItem(items: CartItem[], productId: string): CartItem[] {
  return items
    .map((item) => (item.product.id === productId ? { ...item, count: item.count - 1 } : item))
    .filter((item) => item.count > 0);
}

/** Removes the whole row, however many units it holds. */
export function removeItem(items: CartItem[], productId: string): CartItem[] {
  return items.filter((item) => item.product.id !== productId);
}

export function countOf(items: CartItem[], productId: string): number {
  return items.find((item) => item.product.id === productId)?.count ?? 0;
}

/** Units, not rows: two notebooks and a pen are 3 items. */
export function totalItemsOf(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.count, 0);
}

export function totalAmountOf(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.product.price * item.count, 0);
}

export function formatRupees(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}
