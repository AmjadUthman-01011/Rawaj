import api from "./axios";

export async function register({ email, password, name }) {
  const response = await api.post("/auth/register", {
    data: { email, password, name },
  });
  return response.data; // { data: user, success, message }
}

export async function login({ email, password, rememberMe = false }) {
  const response = await api.post("/auth/login", {
    data: { email, password, rememberMe },
  });
  return response.data;
}

export async function logout() {
  const response = await api.post("/auth/logout");
  return response.data;
}

// Returns the user, or null for a guest. 401 is normal here, not an error.
export async function getMe() {
  try {
    const response = await api.get("/auth/me");
    return response.data.data;
  } catch (error) {
    if (error.response?.status === 401) return null;
    throw error;
  }
}

export async function changePassword({ currentPassword, newPassword }) {
  const response = await api.put("/auth/change-password", { currentPassword, newPassword });
  return response.data;
}

export async function forgotPassword(email) {
  const response = await api.post("/auth/forgot-password", { email });
  return response.data;
}

export async function resetPassword({ token, newPassword }) {
  const response = await api.post("/auth/reset-password", { token, newPassword });
  return response.data;
}