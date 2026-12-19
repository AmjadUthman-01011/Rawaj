"use client";

export default function CategoryCreatePanel({
  open,
  categories,
  busy,
  onClose,
  onSubmit,
}) {
  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const parent = String(fields.get("parent") || "");
    const created = await onSubmit({
      name: String(fields.get("name") || "").trim(),
      description: String(fields.get("description") || "").trim(),
      parent: parent || null,
      sortOrder: Number(fields.get("sortOrder")) || 0,
      isActive: fields.get("isActive") === "on",
      isFeatured: fields.get("isFeatured") === "on",
      image: form.elements.image.files?.[0] || null,
    });
    if (created) form.reset();
  }

  return (
    <section hidden={!open} className="border border-light-primary bg-light-surface-container-lowest p-6 lg:p-8" aria-labelledby="create-category-heading">
      <div className="mb-6 flex items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
        <h2 id="create-category-heading" className="font-headline text-headline-sm text-light-on-surface">
          Create New Category
        </h2>
        <button type="button" onClick={onClose} aria-label="Close form" className="text-light-on-surface-variant hover:text-light-on-surface">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Name</span>
          <input name="name" type="text" required maxLength={100} placeholder="Fashion" className="w-full border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-0" />
        </label>
        <label className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Parent</span>
          <select name="parent" defaultValue="" className="w-full border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-0">
            <option value="">None (Root)</option>
            {categories.map((category) => {
              const id = String(category.id || category._id || "");
              return <option key={id} value={id}>{category.name}</option>;
            })}
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Sort Order</span>
          <input name="sortOrder" type="number" min="0" step="1" defaultValue="1" className="w-full border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-mono-sm tabular-nums text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-0" />
        </label>
        <label className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Category Image (optional)</span>
          <input name="image" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" className="w-full border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-body-md text-light-on-surface file:mr-3 file:border-0 file:bg-light-surface-container-low file:px-2 file:py-1" />
        </label>
        <label className="flex flex-col gap-2 sm:col-span-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Description</span>
          <input name="description" type="text" placeholder="Clothing, shoes and fashion accessories" className="w-full border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-0" />
        </label>
        <div className="flex items-center gap-6 py-2.5">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input name="isActive" type="checkbox" defaultChecked className="border-light-outline text-light-primary focus:ring-light-primary" />
            <span className="font-body text-body-md text-light-on-surface">Active</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input name="isFeatured" type="checkbox" defaultChecked className="border-light-outline text-light-primary focus:ring-light-primary" />
            <span className="font-body text-body-md text-light-on-surface">Featured</span>
          </label>
        </div>
        <button type="submit" disabled={busy} className="w-full bg-olive px-6 py-2.5 font-label text-label-lg uppercase tracking-widest text-on-olive transition-colors hover:bg-light-primary disabled:cursor-not-allowed disabled:opacity-50">
          {busy ? "Saving..." : "Save Category"}
        </button>
      </form>
    </section>
  );
}
