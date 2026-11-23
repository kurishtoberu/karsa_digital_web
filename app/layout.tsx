import type { Metadata } from "next";
import "./globals.css";
import { siteUrl } from "@/content/company";

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  openGraph: { siteName: "Karsa Digital Nusantara", locale: "id_ID", type: "website" },
  title: {
    default: "Karsa Digital Nusantara: Aplikasi Bisnis Siap Coba",
    template: "%s · Karsa Digital Nusantara",
  },
  description:
    "Ringkasin!, Karsa Inventory, dan Teng! Absensi untuk bisnis Indonesia. Coba demo aplikasi Karsa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
