"use client";

export default function ProductCreatePanel({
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
    const created = await onSubmit({
      name: String(fields.get("name") || "").trim(),
      description: String(fields.get("description") || "").trim(),
      category: String(fields.get("category") || ""),
      price: Number(fields.get("price")),
      stock: Number(fields.get("stock")),
      image: form.elements.image.files?.[0] || null,
    });

    if (created) form.reset();
  }

  return (
    <section
      hidden={!open}
      className="border border-light-primary bg-light-surface-container-lowest p-6 lg:p-8"
      aria-labelledby="create-product-heading"
    >
      <div className="mb-6 flex items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
        <h2 id="create-product-heading" className="font-headline text-headline-sm text-light-on-surface">
          Add New Product
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close form"
          className="text-light-on-surface-variant hover:text-light-on-surface"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <label className="flex flex-col gap-2 lg:col-span-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Product Name
          </span>
          <input
            name="name"
            type="text"
            required
            maxLength={120}
            placeholder="Tailored Linen Blazer"
            className="w-full border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-0"
          />
        </label>

        <label className="flex flex-col gap-2 lg:col-span-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Description
          </span>
          <input
            name="description"
            type="text"
            required
            placeholder="A considered everyday layer"
            className="w-full border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-0"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Category
          </span>
          <select
            name="category"
            required
            disabled={categories.length === 0}
            defaultValue=""
            className="w-full border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-0"
          >
            <option value="" disabled>
              {categories.length ? "Select category" : "No categories available"}
            </option>
            {categories.map((category) => (
              <option key={category._id || category.id || category.name} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Price
          </span>
          <input
            name="price"
            type="number"
            min="0"
            step="0.01"
            required
            placeholder="220"
            className="w-full border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-0"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Initial Stock
          </span>
          <input
            name="stock"
            type="number"
            min="0"
            step="1"
            required
            defaultValue="20"
            className="w-full border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-0"
          />
        </label>

        <label className="flex flex-col gap-2 lg:col-span-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Product Image (optional)
          </span>
          <input
            name="image"
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            className="w-full border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-body-md text-light-on-surface file:mr-3 file:border-0 file:bg-light-surface-container-low file:px-2 file:py-1"
          />
        </label>

        <button
          type="submit"
          disabled={busy || categories.length === 0}
          className="w-full bg-olive px-6 py-2.5 font-label text-label-lg uppercase tracking-widest text-on-olive transition-colors hover:bg-light-primary disabled:cursor-not-allowed disabled:opacity-50 lg:col-span-2"
        >
          {busy ? "Saving..." : "Save Product"}
        </button>
      </form>
    </section>
  );
}
