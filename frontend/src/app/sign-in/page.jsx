import AuthFooter from "../../components/auth/AuthFooter";
import AuthEditorialPanel from "../../components/auth/AuthEditorialPanel";
import AuthHeader from "../../components/auth/AuthHeader";
import SignInForm from "../../components/auth/SignInForm";

export const metadata = {
  title: "Sign In — RAWAJ",
};

export default function SignInPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <AuthHeader />
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <AuthEditorialPanel
          imageSrc="https://rawaj-ee5f.vercel.app/uploads/home/ModernBeigeOvercoatPortrait.webp"
          imageAlt="RAWAJ tailored charcoal wool blazer editorial portrait"
          eyebrow="Private Client Access"
          copy="Your tailored wardrobe, saved looks, and seasonal dispatches in one quiet space."
        />
        <section className="lg:col-span-6 flex items-center justify-center px-6 py-12 lg:px-14 lg:py-16">
          <SignInForm />
        </section>
      </main>
      <AuthFooter />
    </div>
  );
}
