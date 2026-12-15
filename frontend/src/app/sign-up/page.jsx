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
          imageSrc="https://lh3.googleusercontent.com/aida/ALJJyrA9ukrwoURXV6qVRmLwMp-8rRgw6VkmaiqB-UpgKKnCWFcnpTZbBv0s9XslA1jbpnS4VyLvOdA7fQa0U2Wybgoflkwkg-TrrqNup_n5M19bD-_X3qdkUPsN4HKwwlY0hoJzw_eAFCvnAuLrCxQU4viN34hefCQYjMVP0gMDbyB9Nernv15aoAP1CxDfv0Ak9aH8V1BjTrbxXEZQYum0YXV7J9Oqk_2OcU8SIEWrwYEdRRNThoCKtW_6"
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
