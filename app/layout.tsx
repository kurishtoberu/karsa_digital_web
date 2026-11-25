import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Poppins } from "next/font/google";
import "./globals.css";
import { siteUrl } from "@/content/company";

// Self-hosted at build time; before this the fonts were named in CSS but never loaded, so browsers fell back to system fonts.
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
// Teng! demo only (same font as the real app); not preloaded on site pages.
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  openGraph: { siteName: "Karsa Digital Nusantara", locale: "id_ID", type: "website" },
  title: {
    default: "Karsa Digital Nusantara: Aplikasi Bisnis Siap Coba",
    template: "%s · Karsa Digital Nusantara",
  },
  description:
    "Ringkasin!, Karsa Inventory, dan Teng! Absen untuk bisnis Indonesia. Coba demo aplikasi Karsa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${poppins.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
