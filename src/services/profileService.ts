import { getAuthHeader } from "../utils/authHeader"; 

const API_BASE = "http://localhost:5139/api/profile";

export async function fetchUserProfile() {
  const response = await fetch(`${API_BASE}/me`, {
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Failed to fetch user profile");
  }

  return await response.json();
}

export async function updateUserProfile(data: {
  name?: string;
  phone?: string;
  address?: string;
}) {
  const response = await fetch(`${API_BASE}/me`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Failed to update user profile");
  }

  return await response.json();
}