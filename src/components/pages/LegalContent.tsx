"use client";

import Link from "next/link";
import { ArrowLeft, FileText, ShieldCheck } from "lucide-react";
import { useLocale } from "@/lib/i18n/provider";
import { LEGAL } from "@/lib/i18n/legal";

export function LegalContent({ kind }: { kind: "privacy" | "terms" }) {
  const { locale } = useLocale();
  const doc = LEGAL[locale][kind];
  const Icon = kind === "privacy" ? ShieldCheck : FileText;
  const other = kind === "privacy" ? "terms" : "privacy";
  const otherLabel = LEGAL[locale][other].title;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs text-foreground-muted transition-colors hover:text-accent"
      >
        <ArrowLeft size={13} /> {locale === "zh" ? "返回首页" : "Back to home"}
      </Link>
      <div className="mt-5 flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <Icon size={20} />
        </span>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-foreground-faint">
            {doc.eyebrow}
          </p>
          <h1 className="font-display mt-0.5 text-3xl font-semibold tracking-tight sm:text-4xl">
            {doc.title}
          </h1>
          <p className="mt-1.5 text-[11px] text-foreground-faint">{doc.updated}</p>
        </div>
      </div>
      <p className="mt-6 text-sm leading-relaxed text-foreground-muted">{doc.intro}</p>

      <div className="vml-card mt-8 divide-y divide-border/70 px-5 sm:px-7">
        {doc.sections.map((section, i) => (
          <section key={section.heading} className="py-6 first:pt-7 last:pb-7">
            <h2 className="flex items-start gap-2.5 text-[15px] font-semibold leading-snug">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[10px] font-semibold text-accent">
                {i + 1}
              </span>
              <span>{section.heading}</span>
            </h2>
            {section.paragraphs?.map((p) => (
              <p key={p} className="mt-2.5 text-[13px] leading-relaxed text-foreground-muted">
                {p}
              </p>
            ))}
            {section.bullets && (
              <ul className="mt-3 space-y-2">
                {section.bullets.map((b) => (
                  <li
                    key={b}
                    className="flex items-start gap-2 text-[13px] leading-relaxed text-foreground-muted"
                  >
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent/60" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex-1 rounded-2xl border border-border bg-surface/70 px-4 py-3 text-xs leading-relaxed text-foreground-muted">
          {doc.contact}
        </p>
        <Link
          href={`/${other}`}
          className="vml-pill vml-pill-outline shrink-0 justify-center px-4 py-2 text-xs"
        >
          {otherLabel}
        </Link>
      </div>
    </div>
  );
}
