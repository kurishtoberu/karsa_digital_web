"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { apps, categoryLabel, type Category } from "@/content/apps";
import { AppCard } from "./app-card";
import { CustomCard } from "./custom-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const categories = (Object.keys(categoryLabel) as Category[]).filter((category) =>
  apps.some((app) => app.category === category),
);

export function Catalog() {
  const [category, setCategory] = useState<Category | "all">("all");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const filtered = apps.filter(
    (a) =>
      (category === "all" || a.category === category) &&
      (!q || [a.name, a.shortName, a.tagline, a.description].some((t) => t.toLowerCase().includes(q))),
  );

  const chip = (active: boolean) =>
    cn(
      "min-h-11 rounded-full border px-4 py-1.5 sm:min-h-0 text-sm font-semibold transition-colors",
      active ? "border-accent bg-accent text-on-accent" : "border-border bg-bg text-fg hover:border-accent",
    );

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filter kategori" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={category === "all"} className={chip(category === "all")} onClick={() => setCategory("all")}>
            Semua
          </button>
          {categories.map((c) => (
            <button key={c} type="button" aria-pressed={category === c} className={chip(category === c)} onClick={() => setCategory(c)}>
              {categoryLabel[c]}
            </button>
          ))}
        </div>
        <label className="relative block sm:w-72">
          <span className="sr-only">Cari aplikasi</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari aplikasi…"
            className="h-10 w-full rounded-md border border-border-input bg-bg pl-9 pr-3 text-sm focus:border-accent focus:outline-2 focus:outline-accent/40"
          />
        </label>
      </div>

      <p className="mt-6 text-sm text-fg-muted" aria-live="polite">
        {filtered.length} aplikasi
      </p>

      {filtered.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={Search}
            title="Tidak ada aplikasi yang cocok"
            description="Coba kata kunci lain atau tampilkan semua kategori."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
              >
                Tampilkan semua
              </Button>
            }
          />
        </div>
      ) : (
        <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a) => (
            <li key={a.slug}>
              <AppCard app={a} />
            </li>
          ))}
          <li>
            <CustomCard />
          </li>
        </ul>
      )}
    </div>
  );
}
