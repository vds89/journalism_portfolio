import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/config";
import { listInternalArticleSlugs } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const staticPages = ["", "/articoli", "/podcast", "/chi-sono", "/contatti", "/privacy"].map((p) => ({ url: `${base}${p}` }));
  const internal = (await listInternalArticleSlugs()).map((a) => ({
    url: `${base}/articoli/${a.slug}`,
    lastModified: a.updatedAt,
  }));
  return [...staticPages, ...internal];
}
