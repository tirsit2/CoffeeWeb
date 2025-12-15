import { getAuthHeader } from "../utils/authHeader";

const API_URL = "http://localhost:5139/api/cart";

export async function fetchCart() {
  const res = await fetch(API_URL, {
    headers: {
      ...getAuthHeader(),
    },
  });

  if (!res.ok) throw new Error("Failed to fetch cart");

  return await res.json(); 
}

export async function addToCart(productId: number) {
  const response = await fetch(`${API_URL}/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify({ productId, quantity: 1 }),
  });

  if (!response.ok) throw new Error("Failed to add to cart");

  return await response.json();
}

export async function removeFromCart(productId: number): Promise<void> {
  const response = await fetch(`${API_URL}/item/${productId}`, {
    method: "DELETE",
    headers: {
      ...getAuthHeader(),
    },
  });

  if (!response.ok) throw new Error("Failed to remove item from cart");
}

export async function clearCart(): Promise<void> {
  const response = await fetch(`${API_URL}/clear`, {
    method: "DELETE",
    headers: {
      ...getAuthHeader(),
    },
  });

  if (!response.ok) throw new Error("Failed to clear cart");
}