import Link from "next/link";

export default function CategoryCard({ category }) {
  return (
    <Link
      href={`/productCategory/${category._id}`}
      aria-label={`Shop ${category.name}`}
      className="group relative block aspect-[3/4] overflow-hidden bg-light-surface-container-low"
    >
      {category.image ? (
        <img
          loading="lazy"
          src={category.image}
          alt={`${category.name} collection`}
          className="h-full w-full object-cover object-center transition-transform duration-350 group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="h-full w-full bg-light-surface-container-low"
          aria-hidden="true"
        />
      )}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-light-outline-variant bg-light-surface-container-lowest/95 p-5">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            {category.name}
          </h2>
          {category.description && (
            <p className="mt-1 font-body text-body-md text-light-on-surface-variant">
              {category.description}
            </p>
          )}
        </div>
        <span
          className="material-symbols-outlined text-title-md text-light-on-surface"
          aria-hidden="true"
        >
          arrow_forward
        </span>
      </div>
    </Link>
  );
}
