
const API_URL = "http://localhost:5000";

export function getToken() {
  return sessionStorage.getItem("adminToken");
}

export function getRole() {
  return sessionStorage.getItem("adminRole");
}

export function setToken(token, role) {
  sessionStorage.setItem("adminToken", token);
  sessionStorage.setItem("adminRole", role);
}

export function clearToken() {
  sessionStorage.removeItem("adminToken");
  sessionStorage.removeItem("adminRole");
}

export async function loginAdmin(email, password) {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email,
      password,
      role: "admin"
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed.");
  }

  if (!data.token || data.role !== "admin") {
    throw new Error("This account is not authorized as an admin.");
  }

  setToken(data.token, data.role);

  return data;
}

export async function apiFetch(endpoint, options = {}) {
  const token = getToken();

  const headers = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  if (response.status === 401) {
    clearToken();
    window.dispatchEvent(new Event("admin-auth-expired"));
  }

  return response;
}
