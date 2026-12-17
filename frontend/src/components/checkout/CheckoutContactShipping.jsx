function Field({
  label,
  name,
  type = "text",
  required = true,
  defaultValue = "",
  placeholder = "",
  autoComplete = name,
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
        {label}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-4 py-3 rounded-none font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-0 focus:outline-none"
      />
    </label>
  );
}

export default function CheckoutContactShipping({ user }) {
  return (
    <>
      <section className="flex flex-col gap-5 pb-8 border-b border-light-outline-variant">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-headline text-headline-sm text-light-on-surface">Contact Information</h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">01 / 03</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="Email Address" name="email" type="email" autoComplete="email" defaultValue={user?.email || ""} />
          <Field label="Phone Number" name="phone" type="tel" autoComplete="tel" placeholder="+971 50 000 0000" />
        </div>
      </section>

      <section className="flex flex-col gap-6 pb-8 border-b border-light-outline-variant">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-headline text-headline-sm text-light-on-surface">Shipping Address</h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">02 / 03</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <Field label="Full Name" name="fullName" defaultValue={user?.name || ""} placeholder="Recipient full name" />
          </div>
          <div className="sm:col-span-2">
            <Field label="Street Address" name="line1" autoComplete="address-line1" placeholder="Building, street name" />
          </div>
          <div className="sm:col-span-2">
            <Field label="Apartment, suite, etc. (optional)" name="line2" autoComplete="address-line2" required={false} />
          </div>
          <Field label="City" name="city" autoComplete="address-level2" />
          <Field label="State / Region" name="region" autoComplete="address-level1" />
          <Field label="Postal Code" name="postalCode" autoComplete="postal-code" />
          <label className="flex flex-col gap-2">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Country / Region</span>
            <select
              name="country"
              defaultValue="Lebanon"
              autoComplete="country-name"
              className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-4 py-3 rounded-none font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0 focus:outline-none"
            >
              <option>Lebanon</option>
              <option>Syria</option>
            </select>
          </label>
        </div>
        <label className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Delivery instructions (optional)
          </span>
          <textarea
            name="notes"
            rows={3}
            className="w-full resize-y bg-light-surface-container-lowest border border-light-outline-variant px-4 py-3 rounded-none font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0 focus:outline-none"
          />
        </label>
      </section>
    </>
  );
}
