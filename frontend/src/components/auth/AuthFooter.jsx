import Link from "next/link";

export default function AuthFooter() {
  return (
    <footer className="bg-light-surface border-t border-light-outline-variant py-6 px-6 lg:px-10">
      <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="font-mono text-mono-sm text-light-on-surface-variant">
          © 2026 RAWAJ. All rights reserved.
        </p>
        <div className="flex items-center gap-6">
          <Link
            href="#"
            className="font-mono text-mono-sm text-light-on-surface-variant hover:text-light-on-surface transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            href="#"
            className="font-mono text-mono-sm text-light-on-surface-variant hover:text-light-on-surface transition-colors"
          >
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
}
