import type { MetadataRoute } from "next";
import { listSupportedPairs } from "@/lib/store";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/rankings`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/rules`, lastModified: now, changeFrequency: "weekly", priority: 0.5 },
    { url: `${siteUrl}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${siteUrl}/privacy`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];

  const rounds = listSupportedPairs().map((p) => ({
    url: `${siteUrl}/rounds/r-2026w-${p.symbol.toLowerCase()}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...rounds];
}
