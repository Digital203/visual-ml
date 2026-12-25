"use client";

import { Monitor } from "lucide-react";
import { useLocale } from "@/lib/i18n/provider";

/** Narrow-screen banner shown above interactive experiments. */
export function MobileLabNotice({ className = "" }: { className?: string }) {
  const { t } = useLocale();
  return (
    <div
      role="note"
      className={`mb-3 flex items-start gap-2.5 rounded-2xl border border-warning/30 bg-warning-soft/80 px-3.5 py-2.5 lg:hidden ${className}`}
    >
      <Monitor size={15} className="mt-0.5 shrink-0 text-warning" />
      <div className="text-xs leading-relaxed">
        <p className="font-medium text-foreground">{t.lab.mobileNoticeTitle}</p>
        <p className="mt-0.5 text-foreground-muted">{t.lab.mobileNoticeBody}</p>
      </div>
    </div>
  );
}
