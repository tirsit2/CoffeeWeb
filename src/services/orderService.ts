import { getAuthHeader } from "../utils/authHeader"; 

const API_BASE = "http://localhost:5139/api/orders";

export async function placeOrder(): Promise<any> {
  const response = await fetch(API_BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error || "Failed to place order");
  }

  return await response.json();
}

export async function fetchAllOrders(): Promise<any[]> {
  const response = await fetch(API_BASE, {
    headers: getAuthHeader(),
  });

  if (!response.ok) throw new Error("Failed to fetch orders");

  return await response.json();
}

export async function fetchOrderById(id: number): Promise<any> {
  const response = await fetch(`${API_BASE}/${id}`, {
    headers: getAuthHeader(),
  });

  if (!response.ok) throw new Error("Order not found");

  return await response.json();
}

export async function updateOrderStatus(id: number, status: string): Promise<void> {
  const response = await fetch(`${API_BASE}/${id}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) throw new Error("Failed to update status");
}