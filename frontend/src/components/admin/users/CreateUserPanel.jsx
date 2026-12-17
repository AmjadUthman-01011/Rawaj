"use client";

export default function CreateUserPanel({ open, busy, onClose, onSubmit }) {
  if (!open) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const created = await onSubmit({
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
    });
    if (created) form.reset();
  }

  return (
    <section className="bg-light-surface-container-lowest border border-light-primary p-6 lg:p-8">
      <div className="flex items-center justify-between gap-4 border-b border-light-outline-variant pb-4 mb-6">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">Invite a User</h2>
          <p className="mt-1 font-body text-body-md text-light-on-surface-variant">
            We’ll send them a secure link to set their password.
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close form" className="text-light-on-surface-variant hover:text-light-on-surface">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
        </button>
      </div>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <label className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Full Name</span>
          <input
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={100}
            placeholder="Full name"
            autoComplete="name"
            className="w-full bg-light-surface border border-light-outline-variant px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Email</span>
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            placeholder="name@domain.com"
            autoComplete="email"
            className="w-full bg-light-surface border border-light-outline-variant px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0 focus:outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="w-full bg-olive text-on-olive px-6 py-2.5 font-label text-label-lg uppercase tracking-widest hover:bg-light-primary transition-colors disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Sending Invite..." : "Send Invitation"}
        </button>
      </form>
    </section>
  );
}
