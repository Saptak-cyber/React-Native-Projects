import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';
import {
  addItem,
  countOf,
  decrementItem,
  removeItem,
  totalAmountOf,
  totalItemsOf,
} from '@/utils/cart';

type CartContextValue = {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getProductCount: (productId: string) => number;
  totalItems: number;
  totalAmount: number;
};

const CartContext = createContext<CartContextValue | null>(null);

/** Wraps the root Stack, so every screen shares one basket and navigation does not reset it. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Functional updates always start from the latest basket, even when taps come quickly.
  const addToCart = (product: Product) => setCartItems((items) => addItem(items, product));

  const decrementQuantity = (productId: string) =>
    setCartItems((items) => decrementItem(items, productId));

  const removeFromCart = (productId: string) =>
    setCartItems((items) => removeItem(items, productId));

  const clearCart = () => setCartItems([]);

  const getProductCount = (productId: string) => countOf(cartItems, productId);

  // Worked out from the rows on every render, so they can never disagree with the basket.
  const totalItems = totalItemsOf(cartItems);
  const totalAmount = totalAmountOf(cartItems);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        decrementQuantity,
        removeFromCart,
        clearCart,
        getProductCount,
        totalItems,
        totalAmount,
      }}>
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
