"use client";

import { useAuth } from "../../context/AuthContext";

// allow: any of "guest" | "user" | "admin"
export default function RoleGate({ allow, fallback = null, children }) {
  const { role } = useAuth();

  if (role === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-light-surface px-6 text-center font-body text-body-md text-light-on-surface-variant">
        <p role="status">Checking administrator access...</p>
      </main>
    );
  }
  if (!allow.includes(role)) return fallback;
  return children;
}