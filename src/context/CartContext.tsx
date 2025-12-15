import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Product } from "../types/Product";
import { fetchCart, addToCart, removeFromCart, clearCart } from "../services/cartService";
import { fetchProductById } from "../services/productService";

type CartItem = Product & { quantity: number };

type CartContextType = {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getItemCount: () => number;
};

export const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  const loadCart = async () => {
    try {
      const rawCart = await fetchCart();
      const fullCart = await Promise.all(
        rawCart.items.map(async (item: { productId: number; quantity: number }) => {
          const product = await fetchProductById(item.productId);
          if (!product) throw new Error("Product not found");
          return { ...product, quantity: item.quantity };
        })
      );
      setCart(fullCart);
    } catch (err) {
      console.error("Failed to fetch cart:", err);
    }
  };

  useEffect(() => { loadCart(); }, []);

  const addToCartHandler = async (product: Product) => {
    try {
      await addToCart(product.id ?? 0);
      await loadCart();
    } catch (err) {
      console.error("Add to cart failed:", err);
    }
  };

  const removeFromCartHandler = async (productId: number) => {
    try {
      await removeFromCart(productId);
      await loadCart();
    } catch (err) {
      console.error("Remove from cart failed:", err);
    }
  };

  const clearCartHandler = async () => {
    try {
      await clearCart();
      await loadCart();
      setCart([]);
    } catch (err) {
      console.error("Clear cart failed:", err);
    }
  };

  const getCartTotal = () => cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const getItemCount = () => cart.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart: addToCartHandler,
        removeFromCart: removeFromCartHandler,
        clearCart: clearCartHandler,
        getCartTotal,
        getItemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
}