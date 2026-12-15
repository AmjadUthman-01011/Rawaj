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
          imageSrc="https://lh3.googleusercontent.com/aida/ALJJyrD6QwBMUbLGXeHE3wgSbFsH4HObcb312WkwWmTfEcfrBs4HkL73dwSrKBZfIEnNTLfFp1Bf3hkaAC1u6_JlWETQ850PD4aGj-og_GFEwYGaRkvhWAvjn5f82Eqt8GowuLlCQhHm0AeB031n_Rzkw4bax05Nt-Ea9E7GM91bjevgGkIeOP9xBL3mIfXtgHqPyKdXntT2Dj-s53oLmKiK_o8lWvr16ewplqEY2RL2XYIE3y6LTk2-Xjd2"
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
