"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/provider";

export function SiteFooter() {
  const { t } = useLocale();
  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-9 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-display text-sm font-semibold">
            {t.brand.name} · {t.brand.latin}
          </p>
          <p className="mt-1 text-sm text-foreground-muted">
            Learn Machine Learning by Seeing, Exploring and Asking.
          </p>
        </div>
        <div className="flex gap-5 text-sm text-foreground-muted">
          <Link href="/knowledge" className="hover:text-accent">
            {t.nav.knowledge}
          </Link>
          <Link href="/courses" className="hover:text-accent">
            {t.nav.courses}
          </Link>
          <Link href="/lab" className="hover:text-accent">
            {t.nav.lab}
          </Link>
          <Link href="/tutor" className="hover:text-accent">
            {t.nav.tutor}
          </Link>
          <Link href="/progress" className="hover:text-accent">
            {t.nav.progress}
          </Link>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-foreground-faint">
        {t.brand.tagline}
      </div>
    </footer>
  );
}
