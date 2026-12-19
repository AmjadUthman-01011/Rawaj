import AdminRouteGate from "../../components/auth/AdminRouteGate";

export default function AdminLayout({ children }) {
  return <AdminRouteGate>{children}</AdminRouteGate>;
}
