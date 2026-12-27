import type { MetadataRoute } from "next";
import { apps } from "@/content/apps";
import { siteUrl } from "@/content/company";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];
  const pages = ["", "/apps", "/custom", "/about", "/contact", "/privacy", "/terms"];
  return [
    ...pages.map((p) => ({ url: `${siteUrl}${p}/` })),
    ...apps.flatMap((a) => [
      { url: `${siteUrl}/apps/${a.slug}/` },
      ...(a.demo.status === "live" ? [{ url: `${siteUrl}/apps/${a.slug}/demo/` }] : []),
    ]),
  ];
}
