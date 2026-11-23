import type { NextConfig } from "next";

// Values are baked into the static HTML at build time, so a production build without them ships a broken site.
if (process.env.NODE_ENV === "production") {
  const missing = ["NEXT_PUBLIC_SITE_URL", "NEXT_PUBLIC_CONTACT_WHATSAPP"].filter((key) => !process.env[key]?.trim());
  if (missing.length) throw new Error(`Isi dulu ${missing.join(", ")} di .env.production sebelum build.`);
}

const nextConfig: NextConfig = {
  // Static files for cPanel shared hosting (Rumahweb): upload the `out/` folder to public_html.
  output: "export",
  // /apps/ringkasin/ -> apps/ringkasin/index.html, which Apache serves without rewrite rules.
  trailingSlash: true,
  // No image server on static hosting; screenshots in public/screens are pre-sized.
  images: { unoptimized: true },
};

export default nextConfig;
