
const API_URL = "http://localhost:3000/api/auth";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include"
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      data?.message || "Authentication request failed"
    );

    error.status = response.status;
    throw error;
  }

  return data;
}

export function registerUser(user) {
  return request("/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(user)
  });
}

export function loginUser(user) {
  return request("/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(user)
  });
}

export async function getCurrentUser(signal) {
  try {
    return await request("/me", { signal });
  } catch (error) {
    if (error.status === 401) {
      return null;
    }

    throw error;
  }
}

export function logoutUser() {
  return request("/logout", {
    method: "POST"
  });
}
