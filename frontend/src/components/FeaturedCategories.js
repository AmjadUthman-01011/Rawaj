import { getFeaturedCategories } from "../api/categories";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function FeaturedCategories() {
  //const categories = [
  //  { name: "Shirts", detail: "Linen & Poplin", image: "https://lh3.googleusercontent.com/aida/ALJJyrABafvfsZGBSObkLLBMGRjOvEHlLBJF8TfXuvusesMlLLzX4AI6iXw-mZHmBoM3qVKOl8I6yMIpoYikks2VkbkoSq69DoNJGSxjj_c2SCZDWf8mEi3NkGeHAwXl9RbdBe_Mubdu6MiY_Ewl6gE48tIUXd_xwBLg5NMq4VQMs-gHkI_E5fEvTM1Zp91AMIdLDW5OBpV0wHu9wv32tALnCrKrD7DVXvep-OW6RFW3dnm2Wd21qPk", alt: "Man wearing a relaxed off-white Belgian linen shirt" },
  //  { name: "Trousers", detail: "Pleated & Tailored", image: "https://lh3.googleusercontent.com/aida/ALJJyrBg0A1Ebkg1N3bE3p-ZnfJZVOfLVzZLfpr56Mka3Dt-Y2SEk_49kU3pRpOzAfIhM3R48itJIOSrT5XeB3r4_BPNAViWwtae0Qq7djXooJl0Y6Ol_YrSfIfbJXzcuY3MvU60Zu2ofVnzWzrg4zInF0aepNt279TtHJJ3SfKYOwv4rMn8Anp3mjuGGJ5ml9jiH0wfrqugq1sjUkf5mqvsk8bv3JO02DRVXligSVDNTzyswVFlgsSm", alt: "Tailored pleated muted olive wool trousers" },
  //  { name: "Outerwear", detail: "Coats & Overshirts", image: "https://lh3.googleusercontent.com/aida/ALJJyrA_TCcyEhTbbeV2S1ujFItnVKIm-Wsc0bxZAyVmfLks3FMMH4FM_pmhwRDy12cjCnevYXymg-kfATncwzC0qZkL7l6ky69j4H6KATmpplH5gs-Q1bVP5rxQ9nK8iVj-9TC76gPyagXVCrrk-mPvru_01I4kwkP013tVsaKAQNR5GN-0qTn_8inMQDQKZEXIeu9G_xryN8jGIX3nQzO2Vt5Jz6jSRjXnVaR1q_uzWyWY3LAQ6yDZf2cx", alt: "Structured warm sand double-faced wool coat" },
  //];

  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchCategories() {
      try {
        setLoading(true);

        const results = await getFeaturedCategories(1, 10);

        setCategories(results.data);
        setPagination(results.pagination);

      } catch (error) {
        setError(error.message);
        console.error(error);

      } finally {
        setLoading(false);
      }
    }

    fetchCategories();
  }, []);

  if (loading) return <p>Loading categories...</p>;

  if (error) return <p>Error: {error}</p>;

  return <section id="collections" className="max-w-[1360px] mx-auto px-6 lg:px-10 py-section">
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
      <div>
        <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant block mb-2">
          Curated Wardrobe
        </span>
        <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
          Featured Categories
        </h2>
      </div>
      <Link href="/shop" className="font-label text-label-lg uppercase tracking-widest text-light-on-surface border-b border-light-primary pb-0.5 hover:text-olive hover:border-olive transition-colors self-start sm:self-auto">
        View All</Link>
    </div>
    <div
      role="region"
      aria-label="Featured categories"
      tabIndex={0}
      className="scrollbar-hidden overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
    >
      <div className="flex w-max items-stretch gap-gutter-lg">
        {categories.map((category) => (
          <Link
            key={category._id}
            href={`/productCategory/${category._id}`}
            className="group relative block aspect-[3/4] w-[min(82vw,420px)] shrink-0 snap-start bg-light-surface-container-low overflow-hidden"
          >
            {category.image && (
              <Image
                loading="lazy"
                src={category.image}
                alt={`${category.name} collection`}
                fill
                unoptimized
                sizes="(max-width: 768px) 82vw, 420px"
                className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-350"
              />
            )}
            <div className="absolute inset-x-0 bottom-0 p-5 bg-light-surface-container-lowest/95 border-t border-light-outline-variant flex items-center justify-between">
              <div>
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  {category.name}
                </h3>
                <p className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant mt-1">
                  {category.description}
                </p>
              </div>
              <span className="material-symbols-outlined text-light-on-surface text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>;
}
