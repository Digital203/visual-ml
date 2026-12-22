"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const NAV = [
  { href: "/", label: "首页" },
  { href: "/knowledge", label: "知识体系" },
  { href: "/courses", label: "课程" },
  { href: "/lab", label: "交互实验室" },
  { href: "/tutor", label: "AI Tutor" },
];

function LogoMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      <rect width="28" height="28" rx="7" fill="var(--accent)" />
      <path
        d="M6 19.5 C 9 19.5, 10 9, 13 9 S 17 19, 22 8.5"
        stroke="#fff"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="13" cy="9" r="2" fill="#fff" />
      <circle cx="22" cy="8.5" r="1.6" fill="#c9d3f8" />
      <circle cx="6.5" cy="19.5" r="1.6" fill="#c9d3f8" />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <LogoMark />
          <span className="flex items-baseline gap-1.5">
            <span className="text-[15px] font-semibold tracking-tight">
              图解ML
            </span>
            <span className="hidden text-xs font-medium text-foreground-faint sm:inline">
              Visual ML
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="主导航">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                isActive(item.href)
                  ? "bg-accent-soft font-medium text-accent"
                  : "text-foreground-muted hover:bg-surface-subtle hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 md:flex">
          <Link
            href="/lab"
            className="rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-foreground-muted transition-colors hover:border-border-strong hover:text-foreground"
          >
            打开实验
          </Link>
        </div>

        <button
          type="button"
          className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-md text-foreground-muted hover:bg-surface-subtle md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="切换导航菜单"
          aria-expanded={open}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <nav
          className="border-t border-border bg-background px-4 py-3 md:hidden"
          aria-label="移动端导航"
        >
          <div className="flex flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`rounded-md px-3 py-2 text-sm ${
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
