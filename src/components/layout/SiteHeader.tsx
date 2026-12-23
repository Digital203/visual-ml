"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useLocale } from "@/lib/i18n/provider";
import { LanguageToggle } from "@/components/ui/LanguageToggle";

function LogoMark() {
  return (
    <svg width="30" height="30" viewBox="0 0 28 28" aria-hidden="true">
      <defs>
        <linearGradient id="vml-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1a73e8" />
          <stop offset="55%" stopColor="#8430ce" />
          <stop offset="100%" stopColor="#d0186b" />
        </linearGradient>
      </defs>
      <rect width="28" height="28" rx="9" fill="url(#vml-logo)" />
      <path
        d="M6 19.5 C 9 19.5, 10 9, 13 9 S 17 19, 22 8.5"
        stroke="#fff"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="13" cy="9" r="2" fill="#fff" />
      <circle cx="22" cy="8.5" r="1.6" fill="#c2dbff" />
      <circle cx="6.5" cy="19.5" r="1.6" fill="#c2dbff" />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { t } = useLocale();

  const NAV = [
    { href: "/", label: t.nav.home },
    { href: "/knowledge", label: t.nav.knowledge },
    { href: "/courses", label: t.nav.courses },
    { href: "/lab", label: t.nav.lab },
    { href: "/tutor", label: t.nav.tutor },
    { href: "/progress", label: t.nav.progress },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <LogoMark />
          <span className="flex items-baseline gap-1.5">
            <span className="font-display text-[16px] font-semibold tracking-tight">
              {t.brand.name}
            </span>
            <span className="hidden text-xs font-medium text-foreground-faint sm:inline">
              {t.brand.latin}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex" aria-label={t.nav.mainAria}>
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`vml-nav-link rounded-full px-3 py-1.5 text-sm transition-colors ${
                isActive(item.href)
                  ? "bg-accent-soft font-medium text-accent"
                  : "text-foreground-muted hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2.5 md:flex">
          <LanguageToggle />
          <Link
            href="/lab"
            className="vml-pill vml-pill-primary px-4 py-1.5 text-sm"
          >
            {t.nav.openLab}
          </Link>
        </div>

        <div className="ml-auto flex items-center gap-1 md:hidden">
          <LanguageToggle compact />
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground-muted hover:bg-surface-subtle"
            onClick={() => setOpen((v) => !v)}
            aria-label={t.nav.toggleMenu}
            aria-expanded={open}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          className="border-t border-border bg-background px-4 py-3 md:hidden"
          aria-label={t.nav.mobileAria}
        >
          <div className="flex flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`rounded-xl px-3 py-2.5 text-sm ${
                  isActive(item.href)
                    ? "bg-accent-soft font-medium text-accent"
                    : "text-foreground-muted"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
