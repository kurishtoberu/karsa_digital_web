import type { Metadata } from "next";
import { Catalog } from "@/components/site/catalog";

export const metadata: Metadata = {
  title: "Semua aplikasi",
  description: "Katalog aplikasi bisnis Karsa: Ringkasin!, Karsa Inventory, dan Teng! Absensi.",
};

export default function AppsPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6">
      <header className="max-w-2xl">
        <h1 className="text-xl font-bold sm:text-2xl sm:font-extrabold">Semua aplikasi</h1>
        <p className="mt-3 text-fg-muted">
          Pilih aplikasi, baca fiturnya, lalu coba demonya langsung di browser.
        </p>
      </header>
      <div className="mt-10">
        <Catalog />
      </div>
    </div>
  );
}
