import axios from "axios";

export const AUTH_EXPIRED_EVENT = "auth:expired";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;
if (!apiBaseUrl) {
  throw new Error("NEXT_PUBLIC_API_URL must be set before building or running the frontend");
}

let parsedApiUrl;
try {
  parsedApiUrl = new URL(apiBaseUrl);
} catch {
  throw new Error("NEXT_PUBLIC_API_URL must be an absolute URL ending in /api");
}

if (
  !["http:", "https:"].includes(parsedApiUrl.protocol) ||
  !parsedApiUrl.hostname ||
  apiBaseUrl !== apiBaseUrl.trim() ||
  parsedApiUrl.username ||
  parsedApiUrl.password ||
  !parsedApiUrl.pathname.replace(/\/+$/, "").endsWith("/api") ||
  parsedApiUrl.search ||
  parsedApiUrl.hash ||
  (process.env.NODE_ENV === "production" &&
    !["localhost", "127.0.0.1", "[::1]"].includes(parsedApiUrl.hostname) &&
    parsedApiUrl.protocol !== "https:")
) {
  throw new Error("NEXT_PUBLIC_API_URL must be an absolute HTTPS API URL ending in /api");
}

const api = axios.create({
  baseURL: apiBaseUrl.replace(/\/+$/, ""),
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