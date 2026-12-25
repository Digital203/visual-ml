"use client";

import Link from "next/link";
import { BookOpen, Compass, Home } from "lucide-react";
import { useLocale } from "@/lib/i18n/provider";

export default function NotFound() {
  const { t } = useLocale();

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <div className="vml-card vml-grid-bg flex w-full flex-col items-center px-6 py-10 sm:px-10">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <Compass size={22} />
        </span>
        <p className="font-display mt-5 text-5xl font-semibold tracking-tight text-accent">
          {t.notFound.badge}
        </p>
        <h1 className="font-display mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          {t.notFound.title}
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-foreground-muted">
          {t.notFound.body}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Link href="/" className="vml-pill vml-pill-primary px-4 py-2 text-sm">
            <Home size={14} /> {t.notFound.home}
          </Link>
          <Link href="/courses" className="vml-pill vml-pill-outline px-4 py-2 text-sm">
            <BookOpen size={14} /> {t.notFound.courses}
          </Link>
        </div>
      </div>
    </div>
  );
}
