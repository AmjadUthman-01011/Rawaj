import Link from "next/link";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import CartItemsList from "../../components/cart/CartItemsList";
import OrderSummary from "../../components/cart/OrderSummary";
import CartRecommendations from "../../components/cart/CartRecommendations";

const cartItems = [
  {
    sku: "SKU RW-2604",
    name: "Relaxed Linen Overshirt",
    details: "Sand · Size M",
    price: 185,
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrB98gVOeOWzxRLh6q9-5hZkV7aWoP0HpbhG9Ofv1jWKoQ0ve1U14E_CUD2Y-2nBJPbWUxRPizFzrjeEKuNwbidKqip0-fDHJ6EaHRDvU1H5fAFkEt_TB6X5q1uf7g9wkaM5sxq1dW1pC1aXZlcRaabNk0HBw-2S62DxaDd44-TkFRC8usAQjDsFvmk1w7Sd6e5eGhSWaSLOzbWjqWHatOLbUFxtMkCqdiBM5Jyy6GXJycx9_4H7WJI5jw",
    alt: "Relaxed Linen Overshirt in Sand",
  },
  {
    sku: "SKU RW-2611",
    name: "Pleated Wool Trousers",
    details: "Charcoal · Size M",
    price: 240,
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrC_4VG71-OwlLgy_ZFlZYf3gOvay-KqtFGeOZNAKquuy3rvgp0lcLyqGego_8vXv9q5EFmBgMDlwijftQG8opa81t1BQS77aQYx5Lf3kQ5BU-pMy-1wNY_vEyMOE2696hGpSzKaDaU6ww02E_R12EvRymXAchBhnO2MB36X6xzFpFUTN7HMg9Wb5i44Qf1t70KEX8gL6skp50Lj82rxjFyrAmiwtRZ0FJTfq15x0YfCW6Z32BWeYA",
    alt: "Pleated Wool Trousers in Charcoal",
  },
  {
    sku: "SKU RW-2619",
    name: "Fine Merino Crewneck",
    details: "Muted Olive · Size L",
    price: 165,
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrDj_5Ak9fafGjWFRSXPFEixZjy2g_8uYArGrnEuvI_a5JkydQ6mIsdpRqFIUV1hbfbxUl7gSMVLsTDQ_8rKyKHI7WzUGmT6-TGovp3jn76j2V3igV_25Wsu9_83W4Ftm2RLTanE6-pAi4uZKrwQ4W4dvZE5T-8md_UbWs3WQfiQ-0obc-k9xEeDTEsE3JiHj4cFx93OLYLzF-V-wecAmtNbUkLoqeibvMOtx2NOqqNRQRBO-w",
    alt: "Fine Merino Crewneck in Muted Olive",
  },
];

export default function CartPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header bagCount={3} bagActive />
      <main className="flex-1">
        <section className="max-w-[1360px] mx-auto px-6 lg:px-10 pt-8 pb-8 border-b border-light-outline-variant">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              <li>
                <Link
                  href="/"
                  className="hover:text-light-on-surface transition-colors"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-light-on-surface">
                Shopping Bag
              </li>
            </ol>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-baseline gap-4">
              <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface">
                Shopping Bag
              </h1>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                03 PIECES
              </span>
            </div>
            <Link
              href="/shop"
              className="font-label text-label-lg uppercase tracking-widest text-light-on-surface border-b border-light-primary pb-0.5 hover:text-olive hover:border-olive transition-colors self-start sm:self-auto"
            >
              Continue Shopping
            </Link>
          </div>
        </section>

        <section className="max-w-[1360px] mx-auto px-6 lg:px-10 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <CartItemsList items={cartItems} />
            <OrderSummary />
          </div>
        </section>

        <CartRecommendations />
      </main>
      <Footer />
    </div>
  );
}
