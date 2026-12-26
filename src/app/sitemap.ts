import type { MetadataRoute } from "next";
import { getCourseSlugs } from "@/content";
import { getSiteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const now = new Date();

  const staticRoutes: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }[] = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/courses", priority: 0.9, changeFrequency: "weekly" },
    { path: "/lab", priority: 0.9, changeFrequency: "weekly" },
    { path: "/knowledge", priority: 0.8, changeFrequency: "monthly" },
    { path: "/tutor", priority: 0.7, changeFrequency: "monthly" },
    { path: "/setup", priority: 0.5, changeFrequency: "monthly" },
    { path: "/progress", priority: 0.4, changeFrequency: "monthly" },
    { path: "/privacy", priority: 0.2, changeFrequency: "monthly" },
    { path: "/terms", priority: 0.2, changeFrequency: "monthly" },
  ];

  return [
    ...staticRoutes.map((r) => ({
      url: `${base}${r.path}`,
      lastModified: now,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    })),
    ...getCourseSlugs().map((slug) => ({
      url: `${base}/courses/${slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
