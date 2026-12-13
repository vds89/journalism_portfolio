import type { MetadataRoute } from "next";
import { isProductionDeploy, siteUrl } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  if (!isProductionDeploy()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/files/", "/media/"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
