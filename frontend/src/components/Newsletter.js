"use client";
import { useState } from "react";
export default function Newsletter() {
  const [submitted, setSubmitted] = useState(false);
  function handleSubmit(event) { event.preventDefault(); setSubmitted(true); event.currentTarget.reset(); }
  return <section className="max-w-[1360px] mx-auto px-6 lg:px-10 py-section border-t border-light-outline-variant">
    <div className="max-w-xl mx-auto text-center flex flex-col items-center gap-6">
      <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
        Stay in Style
      </h2>
      <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
        Receive private invitations to seasonal lookbooks, limited fabric releases, and quiet tailoring notes.
      </p>
      <form onSubmit={handleSubmit} className="w-full flex flex-col sm:flex-row gap-3">
        <label className="flex-1">
          <span className="sr-only">Email Address</span>
          <input type="email" required placeholder="Enter your email address" className="w-full
           bg-light-surface-container-lowest border
            border-light-outline-variant px-4 py-3.5 
            rounded-none font-body text-body-md text-light-on-surface
             placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-0
              focus:outline-none" />
            </label>
            <button type="submit" className="inline-flex items-center justify-center bg-light-primary
             text-light-on-primary px-8 py-3.5 rounded-none font-label text-label-lg uppercase tracking-widest
              hover:bg-olive transition-colors">
                Subscribe
            </button>
            </form>
            {submitted && <p className="font-body text-body-md text-olive">Thank you. You are on the RAWAJ private dispatch list.</p>}
            </div>
            </section>;
}
