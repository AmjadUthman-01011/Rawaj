export default function CheckoutPayment() {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-headline text-headline-sm text-light-on-surface">Payment Method</h2>
        <span className="font-mono text-mono-sm text-light-on-surface-variant">03 / 03</span>
      </div>
      <div className="border border-light-primary bg-light-surface-container-lowest p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-title-md text-light-on-surface" aria-hidden="true">payments</span>
          <div className="flex flex-col gap-1">
            <span className="font-body text-title-md text-light-on-surface">Cash on Delivery</span>
            <span className="font-body text-body-md text-light-on-surface-variant">Pay your courier when your order arrives.</span>
          </div>
        </div>
        <span className="font-label text-label-sm uppercase tracking-widest text-olive">Available</span>
      </div>
      <p className="font-body text-body-md text-light-on-surface-variant">
        Card payments will be available once secure payment processing is connected.
      </p>
    </section>
  );
}
