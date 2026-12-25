import type { Metadata } from "next";

const FALLBACK_SITE_URL = "https://visual-ml-nine.vercel.app";

export const SITE_NAME = "图解ML · Visual ML";
export const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "图解ML · Visual ML：拖一下参数，看懂机器学习",
  type: "image/png",
} as const;

/** Public origin, overridable via NEXT_PUBLIC_SITE_URL at build time. */
export function getSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? FALLBACK_SITE_URL).trim();
  return raw.replace(/\/+$/, "");
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${getSiteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Shared Open Graph / Twitter metadata for a page. */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
}): Metadata {
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "zh_CN",
      alternateLocale: ["en_US"],
      url,
      title,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE.url],
    },
  };
}
