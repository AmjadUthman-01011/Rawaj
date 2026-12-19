"use client";

import { useEffect, useRef } from "react";

export default function ConfirmActionDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  busy = false,
  error = "",
  onConfirm,
  onClose,
}) {
  const confirmButtonRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    confirmButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape" && !busy) onCloseRef.current();
    }
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [busy, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close confirmation"
        disabled={busy}
        onClick={onClose}
        className="absolute inset-0 bg-charcoal-black/60 disabled:cursor-wait"
      />
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-action-title"
        aria-describedby="confirm-action-message"
        className="relative z-10 w-full max-w-lg border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-xl sm:p-8"
      >
        <div className="mb-5 flex items-start gap-4">
          <span className="material-symbols-outlined mt-0.5 text-headline-sm text-error" aria-hidden="true">
            warning
          </span>
          <div className="flex-1">
            <h2 id="confirm-action-title" className="font-headline text-headline-sm text-light-on-surface">
              {title}
            </h2>
            <p id="confirm-action-message" className="mt-2 font-body text-body-md text-light-on-surface-variant">
              {message}
            </p>
          </div>
        </div>

        {error && (
          <p className="mb-5 border border-error/40 bg-error/5 px-4 py-3 font-body text-body-md text-error" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="border border-light-outline-variant px-5 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-on-surface transition-colors hover:border-light-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            Keep it
          </button>
          <button
            ref={confirmButtonRef}
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="bg-error px-5 py-2.5 font-label text-label-sm uppercase tracking-widest text-on-error transition-colors hover:bg-charcoal-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
