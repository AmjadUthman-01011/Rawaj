import { Suspense } from "react";
import AdminProductDetail from "../../../../components/admin/products/AdminProductDetail";

export const instant = false;

export default function AdminProductPage({ params }) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-light-surface px-6 py-12 text-center font-body text-body-md text-light-on-surface-variant">
          Loading product details...
        </main>
      }
    >
      <AdminProductContent params={params} />
    </Suspense>
  );
}

async function AdminProductContent({ params }) {
  const { id } = await params;
  return <AdminProductDetail id={id} />;
}
