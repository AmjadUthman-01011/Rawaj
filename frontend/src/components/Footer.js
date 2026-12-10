export default function Footer() {
  return <footer 
  className="bg-charcoal-black text-light-on-primary pt-16 pb-10 px-6 lg:px-10">
    <div className="max-w-[1360px] mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-light-on-surface-variant/30">
        <div className="md:col-span-4 flex flex-col gap-4">
          <a href="#" className="font-display text-headline-sm tracking-widest uppercase text-light-on-primary">
            RAWAJ
          </a>
          <p className="font-body text-body-md text-sand max-w-xs">
            Contemporary menswear defined by timeless tailoring, natural textiles, and everyday confidence.
          </p>
        </div>
        <div className="md:col-span-3 flex flex-col gap-3">
          <h3 className="font-label text-label-sm uppercase tracking-widest text-sand mb-1">
            Navigation
          </h3>
          {[["Home","#"],["Shop","#new-arrivals"],["Collections","#collections"],["Our Story","#our-story"]]
          .map(([label,href]) => 
          <a key={label} href={href} className="font-body text-body-md text-light-on-primary hover:text-sand">{label}
          </a>)}</div><div className="md:col-span-3 flex flex-col gap-3">
            <h3 className="font-label text-label-sm uppercase tracking-widest text-sand mb-1">
              Customer Support
            </h3>
            {["Shipping & Returns","Size Guide","Contact Us","FAQ"]
            .map((label) => 
          <a key={label} href="#" className="font-body text-body-md text-light-on-primary hover:text-sand">
            {label}
          </a>)}
        </div>
        <div className="md:col-span-2 flex flex-col gap-3">
          <h3 className="font-label text-label-sm uppercase tracking-widest text-sand mb-1">
            Social
          </h3>
          {["Instagram","Pinterest","Editorial Journal"]
          .map((label) => 
          <a key={label} href="#" className="font-body text-body-md text-light-on-primary hover:text-sand">
            {label}
          </a>)}
        </div>
      </div>
      <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <p className="font-mono text-mono-sm text-sand">© 2026 RAWAJ. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <a href="#" className="font-mono text-mono-sm text-sand hover:text-light-on-primary">
            Privacy Policy
          </a>
          <a href="#" className="font-mono text-mono-sm text-sand hover:text-light-on-primary">
            Terms of Service
          </a>
        </div>
      </div>
    </div>
  </footer>;
}
