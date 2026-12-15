import Image from "next/image";

const recommendations = [
  {
    name: "Double-Faced Overcoat",
    price: 490,
    details: "Warm Taupe — Wool & Cashmere",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrBTcK8fGrod_BhR77SgaM4x2DeaeqJSfMXe-dK9Eu_clP_ArCYtImHMmPv1LYE7i6jreV_lSi6Sq7fCKMdKyMqLXZr9WCn6-B6ljbkRM2jgeLn3FAiRzFlk862C6QxLj50VwXGzF95A2RADpN97Wx0E81ZeYJvivOJ3250C3RXt5eLG68dfO9-V7RmBulZnCdldib0GBRzlf06X6z-fFkyZX2rdpBT9v6g9OW2CfFAd2kAMcg",
  },
  {
    name: "Crisp Poplin Shirt",
    price: 145,
    details: "Ivory — Organic Cotton Poplin",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrB6vaFGXQzyTn0a3lzKpnEFtA5y8lYiwbhMhhn52qWWbop86ZrBFtu9hRjYfoHzS4x132mrWyHePRSu32UWY0w6pTJax3pNA2UhdaxEgRZYYmZ_OO0P6VdSsLBlvHbatXOg-NPCRwVnbMFgZ0ffqjqRg8nU-xWonCx5Fx1cgpCKkgr1Edl_Yq-P9dC3X5Eql-bsMgoT4ejGPxUZj-X2Y_KAkYXmw695X3rTKRH3b0lUzKMfLfaTvKojmFZ8Uw",
  },
  {
    name: "Brushed Field Jacket",
    price: 360,
    details: "Muted Olive — Wool & Cotton",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrCAtD7mOmWZA5WPC8TJVnI5QckvrNSrWyX_czVFTfOav-KYePg3icYr0cnQPsXS_xsqOx78qDPb_TOU2GXKkhDjSmIQq-QC-KTFXCTAhN7Nma-0gcZ_LmgLUKoEsH0M5rqWsXCXip_E5O0qBlR0tF6YTYuMNY-T3me3eS_THSSRLBeftXr96fDSgmIEt5cnkEcoqMnIH805mkhCu_AGGNLCb4aW75X2pPvu61qiNJfRfKLq836yWUjSlDiyNw",
  },
  {
    name: "Cashmere Woven Scarf",
    price: 120,
    details: "Sand — 100% Cashmere",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrA2nkHgt8QXt2asZY29cDjw0eeYjnezVriz5CvBgIdWVJAK_EhDMgMzLr9Rh11YgM-XeV7Isa8-3xuNfJzW6bph3bZxJwLNOLLMspdNnqkJoqd4IUi1QIgL32a4jkQtC4yvmzU6Hj8KuwLMwVkjEDQLosB10Sj3gSSWYCpQ4ywAg9jAeLqdv-pkzkQgk8oHIRC4dScCT1C4UHsKPw9Nd9zY_ar4mDM6GINKmm0rOMffJ9Z6Mg_P11V3oJc",
  },
];

function RecommendationCard({ item }) {
  return (
    <article className="group flex flex-col h-full bg-light-surface">
      <div className="aspect-[3/4] bg-light-surface-container-low overflow-hidden mb-4">
        <Image
          src={item.image}
          alt={item.name}
          width={560}
          height={750}
          unoptimized
          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
        />
      </div>
      <header className="flex items-baseline justify-between gap-4 mb-1">
        <h3 className="font-body text-title-md text-light-on-surface">
          {item.name}
        </h3>
        <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
          ${item.price}
        </span>
      </header>
      <p className="font-body text-body-md text-light-on-surface-variant mb-4">
        {item.details}
      </p>
      <footer className="mt-auto">
        <button
          type="button"
          className="w-full border border-light-primary text-light-on-surface py-2.5 px-4 font-label text-label-lg uppercase tracking-widest hover:bg-light-primary hover:text-light-on-primary transition-colors"
        >
          Add to Bag
        </button>
      </footer>
    </article>
  );
}

export default function CartRecommendations() {
  return (
    <section className="max-w-[1360px] mx-auto px-6 lg:px-10 py-section border-t border-light-outline-variant">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant block mb-2">
            Complete the Wardrobe
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
            You May Also Consider
          </h2>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
        {recommendations.map((item) => (
          <RecommendationCard key={item.name} item={item} />
        ))}
      </div>
    </section>
  );
}
