"use client";

import Link from "next/link";
import { ShieldCheck, Sparkles } from "lucide-react";
import { useLocale } from "@/lib/i18n/provider";

export function SiteFooter() {
  const { t } = useLocale();
  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-sm">
            <p className="font-display text-sm font-semibold">
              {t.brand.name} · {t.brand.latin}
            </p>
            <p className="mt-1 text-sm text-foreground-muted">
              Learn Machine Learning by Seeing, Exploring and Asking.
            </p>
          </div>
          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-foreground-muted"
          >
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
            <Link href="/setup" className="hover:text-accent">
              {t.footer.setup}
            </Link>
            <Link href="/progress" className="hover:text-accent">
              {t.nav.progress}
            </Link>
            <span aria-hidden className="hidden h-3.5 w-px bg-border sm:inline-block" />
            <Link href="/privacy" className="hover:text-accent">
              {t.footer.privacy}
            </Link>
            <Link href="/terms" className="hover:text-accent">
              {t.footer.terms}
            </Link>
          </nav>
        </div>

        <div className="mt-7 space-y-2 border-t border-border/70 pt-5 text-[11px] leading-relaxed text-foreground-faint">
          <p className="flex items-start gap-1.5">
            <Sparkles size={12} className="mt-0.5 shrink-0 text-accent/70" aria-hidden />
            <span>{t.footer.aiNotice}</span>
          </p>
          <p className="flex items-start gap-1.5">
            <ShieldCheck size={12} className="mt-0.5 shrink-0 text-success/70" aria-hidden />
            <span>{t.footer.disclaimer}</span>
          </p>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-foreground-faint">
        {t.footer.rights} · {t.brand.tagline}
      </div>
    </footer>
  );
}
