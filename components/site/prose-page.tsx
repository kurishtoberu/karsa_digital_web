import type { ReactNode } from "react";

export function ProsePage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-xl font-bold sm:text-2xl sm:font-extrabold">{title}</h1>
      <p className="mt-2 text-sm text-fg-muted">Terakhir diperbarui: {updated}</p>
      <p className="mt-6 rounded-md bg-warning-soft px-4 py-3 text-sm font-medium text-warning">
        Draf. Perlu ditinjau oleh penasihat hukum sebelum situs diluncurkan.
      </p>
      <div className="mt-8 space-y-6 text-fg-muted [&_h2]:mt-10 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-fg [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
        {children}
      </div>
    </article>
  );
}
