"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import { getErrorMessage } from "../../api/errors";

export default function SignUpForm() {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

    async function handleSubmit(event) {
      event.preventDefault();
      setSubmitting(true);
      setFeedback("");
      try {
        const user = await register({ email, password,name });
        router.push(user.role === "admin" ? "/admin" : "/");
      } catch (error) {
        setFeedback(getErrorMessage(error));
      } finally {
        setSubmitting(false);
      }
}

  function handleSocialSignUp(provider) {
    setFeedback(`${provider} sign-up is not connected yet.`);
  }

  return (
    <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant p-8 sm:p-10 flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <span className="font-label text-label-sm uppercase tracking-widest text-olive">
          New Member
        </span>
        <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface">
          Create Account
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Join RAWAJ for private lookbook previews, saved measurements, and
          effortless checkout.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        
          <label htmlFor="signup-first-name" className="flex flex-col gap-2">
            <span className="w-full font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              Name
            </span>
            <input
              id="signup-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              placeholder="Karim"
              className="w-full bg-light-surface border border-light-outline-variant px-4 py-3 rounded-none font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-0 focus:outline-none"
            />
          </label>
        

        <label htmlFor="signup-email" className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Email Address
          </span>
          <input
            id="signup-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="you@domain.com"
            className="w-full bg-light-surface border border-light-outline-variant px-4 py-3 rounded-none font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-0 focus:outline-none"
          />
        </label>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="signup-password"
            className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant"
          >
            Password
          </label>
          <div className="relative flex items-center">
            <input
              id="signup-password"
              type={passwordVisible ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              autoComplete="new-password"
              placeholder="Create a password"
              className="w-full bg-light-surface border border-light-outline-variant pl-4 pr-12 py-3 rounded-none font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-0 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setPasswordVisible((visible) => !visible)}
              aria-label={passwordVisible ? "Hide password" : "Show password"}
              aria-pressed={passwordVisible}
              className="absolute right-3 inline-flex items-center justify-center w-8 h-8 text-light-on-surface-variant hover:text-light-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {passwordVisible ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>
          <span className="font-body text-body-md text-light-on-surface-variant">
            Minimum 8 characters.
          </span>
        </div>

        <label className="inline-flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            defaultChecked
            className="mt-1 w-4 h-4 rounded-none border-light-outline-variant text-light-primary focus:ring-light-primary"
          />
          <span className="font-body text-body-md text-light-on-surface-variant">
            Receive private invitations to seasonal lookbooks and limited
            fabric releases.
          </span>
        </label>

        <button
          disabled={submitting}
          type="submit"
          className="w-full inline-flex items-center justify-center bg-light-primary text-light-on-primary px-8 py-3.5 rounded-none font-label text-label-lg uppercase tracking-widest hover:bg-olive transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
        >
          Create Account
        </button>

        {feedback && (
          <p
            role="status"
            aria-live="polite"
            className="font-body text-body-md text-olive bg-olive-tint/60 px-4 py-3 border-l-2 border-olive"
          >
            {feedback}
          </p>
        )}
      </form>

      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-light-outline-variant" />
        <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
          or
        </span>
        <div className="flex-1 h-px bg-light-outline-variant" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleSocialSignUp("Google")}
          className="w-full inline-flex items-center justify-center gap-2 border border-light-outline-variant bg-light-surface px-4 py-3 rounded-none font-label text-label-sm uppercase tracking-widest text-light-on-surface hover:border-light-primary transition-colors"
        >
          Google
        </button>
        <button
          type="button"
          onClick={() => handleSocialSignUp("Apple")}
          className="w-full inline-flex items-center justify-center gap-2 border border-light-outline-variant bg-light-surface px-4 py-3 rounded-none font-label text-label-sm uppercase tracking-widest text-light-on-surface hover:border-light-primary transition-colors"
        >
          Apple
        </button>
      </div>

      <div className="border-t border-light-outline-variant pt-5 text-center">
        <p className="font-body text-body-md text-light-on-surface-variant">
          Already have an account?
          <Link
            href="/sign-in"
            className="font-label text-label-sm uppercase tracking-widest text-light-on-surface border-b border-light-primary ml-1 hover:text-olive hover:border-olive transition-colors"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
