"use client";

import { useLocale } from "@/lib/i18n/provider";
import { LOCALES } from "@/lib/i18n/config";

/** Google-style segmented language switch. */
export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useLocale();

  return (
    <div
      role="group"
      aria-label={t.nav.switchLang}
      className="inline-flex items-center rounded-full border border-border bg-surface p-0.5"
    >
      {LOCALES.map((l) => {
        const active = locale === l.id;
        return (
          <button
            key={l.id}
            type="button"
            onClick={() => setLocale(l.id)}
            aria-pressed={active}
            className={`rounded-full text-xs transition-all duration-200 ${
              compact ? "px-2.5 py-1" : "px-3 py-1"
            } ${
              active
                ? "bg-accent font-medium text-accent-foreground shadow-sm"
                : "text-foreground-muted hover:bg-surface-subtle hover:text-foreground"
            }`}
          >
            {compact ? l.short : l.label}
          </button>
        );
      })}
    </div>
  );
}
