const API_URL = "http://localhost:5139/api/auth";

export async function loginUser(email: string, password: string) {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error("Invalid credentials");
  }

  return await response.json(); 
}

export async function registerUser(data: {
  email: string;
  password: string;
  name?: string;
  phone?: string;
  address?: string;
}) {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: data.name || "",
      email: data.email,
      password: data.password,
      phone: data.phone || "",
      address: data.address || "",
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "Registration failed");
  }

  return await response.json(); 
}