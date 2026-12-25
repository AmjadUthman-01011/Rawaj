import Image from "next/image";

export default function AuthEditorialPanel({ imageSrc, imageAlt, eyebrow, copy }) {
  return (
    <section
      aria-label={eyebrow}
      className="hidden lg:block lg:col-span-6 relative bg-gradient-to-br from-light-surface-container-low via-sand-light to-light-surface-container overflow-hidden"
    >
      <Image
        loading="lazy"
        src={imageSrc}
        alt={imageAlt}
        fill
        priority
        unoptimized
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-x-0 bottom-0 p-10 bg-light-surface-container-lowest/95 border-t border-light-outline-variant">
        <span className="font-label text-label-sm uppercase tracking-widest text-olive block mb-2">
          {eyebrow}
        </span>
        <p className="font-headline text-headline-sm text-light-on-surface max-w-md">
          {copy}
        </p>
      </div>
    </section>
  );
}
