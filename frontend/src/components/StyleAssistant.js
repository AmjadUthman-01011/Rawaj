"use client";
import { useState } from "react";
export default function StyleAssistant() {
  const [open, setOpen] = useState(false);
  return <section className="max-w-[1360px] mx-auto px-6 lg:px-10 py-section">
    <div className="bg-light-surface-container-lowest border border-light-outline-variant 
    grid grid-cols-1 lg:grid-cols-12 items-stretch">
      <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto bg-light-surface-container-low overflow-hidden">
      <img loading="lazy" src="https://lh3.googleusercontent.com/aida/ALJJyrAgFP7iHTr-vSvVHXB74FxUAYxPxnKqliKII_gbM7DydS4Hp8V80qIWIpyu6-Px6TezjLUWEY2WqBjeePQSg5pjEktNbbeNdRgfzP7TmbaNOd3AL7vPIuwHqtMI3ps0IgA8ABbb07RAQTzOk4C7mIHfOtb4OqvJOFzgeqM1mhUz_6dVIWZItwcsqyOLmZ7ZXsvEe-odeDUoInwb6JyH6Uvn0nRP6X1iDtN1oKnKU9FTqomSg9g4NATQdhhaOrGT"
       alt="Curated menswear wardrobe pieces including folded linen shirt, wool trousers, and leather accessories on travertine stone" className="w-full h-full object-cover object-center" />
       </div>
       <div className="lg:col-span-6 p-8 lg:p-14 flex flex-col justify-center items-start gap-6">
        <span className="inline-flex items-center gap-2 bg-olive-tint text-on-olive-tint px-3 py-1 font-label 
        text-label-sm uppercase tracking-widest">AI Style Assistant
        </span>
        <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">Find Your Style</h2>
        <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
          Share your occasion, climate, and preferred fit. Our AI Style Assistant pairs tailored RAWAJ essentials into a cohesive capsule wardrobe built around your daily rhythm.</p>
          <button type="button" onClick={() => setOpen(!open)} className="inline-flex items-center gap-2.5 bg-olive text-on-olive px-7 py-3.5 rounded-none font-label text-label-lg uppercase tracking-widest hover:bg-light-primary transition-colors">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">auto_awesome</span>
            <span>Get Style Recommendations</span>
            </button>
            {open && <p className="font-body text-body-md text-olive bg-olive-tint/60 px-4 py-3 border-l-2 border-olive">Recommended Capsule: Relaxed Linen Overshirt (Sand) + Pleated Wool Trousers (Charcoal) + Fine Merino Crewneck (Muted Olive).</p>}
            </div>
            </div>
            </section>;
}
