import type { MetadataRoute } from "next";

import { siteUrl } from "@/content/company";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/design"] },
    sitemap: siteUrl ? `${siteUrl}/sitemap.xml` : undefined,
  };
}
