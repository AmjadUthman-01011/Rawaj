import { redirect } from "next/navigation";
import { Suspense } from "react";
import AdminCategoryDetail from "../../../../components/admin/categories/AdminCategoryDetail";

export const instant = false;

export default function AdminCategoryPage({ params }) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-light-surface px-6 py-12 text-center font-body text-body-md text-light-on-surface-variant">
          Loading category details...
        </main>
      }
    >
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }) {
  const { id } = await params;
  if (!id) redirect("/admin/categories");
  return <AdminCategoryDetail id={id} />;
}