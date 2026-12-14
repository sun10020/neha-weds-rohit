import type { MetadataRoute } from "next";
import { pageEnabled } from "@/config/features";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    ...(pageEnabled("shareMemories") ? [{ url: `${base}/share-memories`, changeFrequency: "weekly" as const, priority: 0.8 }] : []),
  ];
}
