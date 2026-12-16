"use client";

import Link from "next/link";
import { useState } from "react";
import { resetPassword } from "../../api/auth";
import { getErrorMessage } from "../../api/errors";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [complete, setComplete] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const token = new URLSearchParams(window.location.search).get("token") || "";
    if (!token) {
      setFeedback("This reset link is invalid or has expired.");
      return;
    }
    if (password !== confirmPassword) {
      setFeedback("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    setFeedback("");
    try {
      const result = await resetPassword({ token, newPassword: password });
      setFeedback(result.message);
      setComplete(true);
    } catch (error) {
      setFeedback(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-12">
      <section className="w-full max-w-md border border-light-outline-variant bg-light-surface-container-lowest p-8">
        <h1 className="font-display text-headline-sm text-light-on-surface">
          Reset your password
        </h1>
        {complete ? (
          <Link href="/sign-in" className="mt-6 inline-block underline">
            Return to sign in
          </Link>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
            <label className="flex flex-col gap-2">
              <span>New password</span>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="border border-light-outline-variant px-4 py-3"
              />
            </label>
            <label className="flex flex-col gap-2">
              <span>Confirm new password</span>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="border border-light-outline-variant px-4 py-3"
              />
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="bg-light-primary px-6 py-3 text-light-on-primary disabled:opacity-50"
            >
              Reset password
            </button>
          </form>
        )}
        {feedback && <p className="mt-4" role="status">{feedback}</p>}
      </section>
    </main>
  );
}
