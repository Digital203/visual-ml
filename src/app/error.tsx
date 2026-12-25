"use client";

import Link from "next/link";
import { Home, RotateCcw, TriangleAlert } from "lucide-react";
import { useLocale } from "@/lib/i18n/provider";

function errorDigest(error: unknown): string | null {
  if (error && typeof error === "object" && "digest" in error) {
    const digest = (error as { digest?: unknown }).digest;
    if (typeof digest === "string" && digest.length > 0) return digest;
  }
  return null;
}

export default function RouteError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const { t } = useLocale();
  const digest = errorDigest(error);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <div className="vml-card vml-grid-bg flex w-full flex-col items-center px-6 py-10 sm:px-10">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-danger-soft text-danger">
          <TriangleAlert size={22} />
        </span>
        <p className="mt-5 text-[11px] font-medium uppercase tracking-wide text-foreground-faint">
          {t.errorPage.badge}
        </p>
        <h1 className="font-display mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          {t.errorPage.title}
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-foreground-muted">
          {t.errorPage.body}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => retry()}
            className="vml-pill vml-pill-primary px-4 py-2 text-sm"
          >
            <RotateCcw size={14} /> {t.errorPage.retry}
          </button>
          <Link href="/" className="vml-pill vml-pill-outline px-4 py-2 text-sm">
            <Home size={14} /> {t.errorPage.home}
          </Link>
        </div>
        {digest && (
          <p className="mt-6 font-mono text-[10px] tracking-wide text-foreground-faint">
            {t.errorPage.detail}: {digest}
          </p>
        )}
      </div>
    </div>
  );
}
