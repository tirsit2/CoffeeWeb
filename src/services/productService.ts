import type { Product } from "../types/Product";
import { getAuthHeader } from "../utils/authHeader";

const API_URL = "http://localhost:5139/api/products";

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error("Failed to fetch products");
  return await response.json();
}

export async function fetchProductById(id: number): Promise<Product | null> {
  const response = await fetch(`${API_URL}/${id}`);
  if (!response.ok) return null;
  return await response.json();
}

export async function createProduct(product: Product): Promise<Product> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify(product),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Create product error response:", errorText);
    throw new Error("Failed to create product");
  }

  return await response.json();
}

export async function updateProduct(
  id: number,
  product: Product | FormData
): Promise<void> {
  const isFormData = product instanceof FormData;
  const headers = isFormData ? getAuthHeader() : { 
    "Content-Type": "application/json",
    ...getAuthHeader()
  };

  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    body: isFormData ? product : JSON.stringify(product),
    headers,
  });

  if (!response.ok) throw new Error("Failed to update product");
}

export async function deleteProduct(id: number): Promise<boolean> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: {
      ...getAuthHeader(),
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Delete product error response:", errorText);
    throw new Error("Failed to delete product");
  }

  return true; 
}