import AuthEditorialPanel from "../../components/auth/AuthEditorialPanel";
import AuthFooter from "../../components/auth/AuthFooter";
import AuthHeader from "../../components/auth/AuthHeader";
import SignUpForm from "../../components/auth/SignUpForm";

export const metadata = {
  title: "Create Account — RAWAJ",
};

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <AuthHeader />
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <AuthEditorialPanel
          imageSrc="https://rawaj-ee5f.vercel.app/uploads/home/ModernPortraitinWarmMinimalistInterior.webp"
          imageAlt="RAWAJ structured sand wool coat editorial portrait"
          eyebrow="Private Client Membership"
          copy="Early access to seasonal capsules, saved sizing, and complimentary express delivery."
        />
        <section className="lg:col-span-6 flex items-center justify-center px-6 py-12 lg:px-14 lg:py-16">
          <SignUpForm />
        </section>
      </main>
      <AuthFooter />
    </div>
  );
}
