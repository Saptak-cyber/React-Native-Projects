import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';
import { addItem, countOf, decrementItem } from '@/utils/cart';

type CartContextValue = {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  getProductCount: (productId: string) => number;
};

const CartContext = createContext<CartContextValue | null>(null);

/** Wraps the root Stack, so every screen shares one basket and navigation does not reset it. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Functional updates always start from the latest basket, even when taps come quickly.
  const addToCart = (product: Product) => setCartItems((items) => addItem(items, product));

  const decrementQuantity = (productId: string) =>
    setCartItems((items) => decrementItem(items, productId));

  const getProductCount = (productId: string) => countOf(cartItems, productId);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, decrementQuantity, getProductCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return cart;
}
