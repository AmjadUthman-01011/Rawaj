import axios from "axios";

export const AUTH_EXPIRED_EVENT = "auth:expired";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
  withCredentials: true, // send the httpOnly cookie
  headers: {
    "Content-Type": "application/json",
  },
});

// If a protected call returns 401 (cookie expired or user disabled),
// tell AuthProvider to fall back to guest.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url ?? "";
    const isAuthCall = url.startsWith("/auth/");

    if (status === 401 && !isAuthCall && typeof window !== "undefined") {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  }
);

export default api;