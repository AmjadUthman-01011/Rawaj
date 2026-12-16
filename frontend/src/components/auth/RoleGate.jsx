"use client";

import { useAuth } from "../../context/AuthContext";

// allow: any of "guest" | "user" | "admin"
export default function RoleGate({ allow, fallback = null, children }) {
  const { role } = useAuth();

  if (role === "loading") {
    return <p role="status" className="py-12 text-center">Loading...</p>;
  }
  if (!allow.includes(role)) return fallback;
  return children;
}