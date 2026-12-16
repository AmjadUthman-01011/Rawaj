import Link from "next/link";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-6 py-16 lg:px-10">
        <p className="font-label text-label-sm uppercase tracking-widest text-olive">
          Our story
        </p>
        <h1 className="mt-3 font-display text-display-md-mobile text-light-on-surface lg:text-display-md">
          Thoughtful pieces, made to last.
        </h1>
        <p className="mt-6 max-w-2xl font-body text-body-md leading-7 text-light-on-surface-variant">
          RAWAJ brings together contemporary menswear, considered materials,
          and timeless silhouettes for everyday wear.
        </p>
        <Link href="/shop" className="mt-8 inline-block underline">
          Explore the collection
        </Link>
      </main>
      <Footer />
    </div>
  );
}