"use client";

import dynamic from "next/dynamic";
import type { AppSlug } from "@/components/ui/app-icon";

function DemoSkeleton() {
  return (
    <div className="flex min-h-dvh bg-surface" aria-busy="true" aria-label="Memuat demo">
      <div className="hidden w-60 shrink-0 border-r border-border bg-bg p-4 lg:block">
        <div className="h-8 w-40 animate-pulse rounded-md bg-surface-2" />
        <div className="mt-8 space-y-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-9 animate-pulse rounded-md bg-surface-2" />
          ))}
        </div>
      </div>
      <div className="flex-1 p-6">
        <div className="h-7 w-48 animate-pulse rounded-md bg-surface-2" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-lg bg-surface-2" />
          ))}
        </div>
        <div className="mt-6 h-64 animate-pulse rounded-lg bg-surface-2" />
      </div>
    </div>
  );
}

/** Same outline as the Teng! demo: yellow bar, phone screen, and the steps beside it on wide screens. */
function TengSkeleton() {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-surface" aria-busy="true" aria-label="Memuat demo">
      <div className="h-16 shrink-0 bg-highlight sm:h-[49px]" />
      <div className="flex min-h-0 flex-1 justify-center gap-10 sm:px-6 sm:py-8">
        <div className="h-full w-full space-y-4 bg-bg p-4 sm:h-[780px] sm:max-h-full sm:w-[390px] sm:shrink-0 sm:rounded-[2rem] sm:border-[10px] sm:border-teng-dark">
          <div className="h-8 w-32 animate-pulse rounded-teng bg-surface-2" />
          <div className="h-64 animate-pulse rounded-teng bg-surface-2" />
          <div className="h-24 animate-pulse rounded-teng bg-surface-2" />
        </div>
        <div className="hidden w-80 shrink-0 space-y-3 self-center lg:block">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-teng bg-surface-2" />
          ))}
        </div>
      </div>
    </div>
  );
}

// Client-only: demo state is read from localStorage on first render.
const demos: Partial<Record<AppSlug, React.ComponentType>> = {
  inventory: dynamic(() => import("@/demos/inventory/app"), { ssr: false, loading: DemoSkeleton }),
  absensi: dynamic(() => import("@/demos/absensi/app"), { ssr: false, loading: TengSkeleton }),
  ringkasin: dynamic(() => import("@/demos/ringkasin/app"), { ssr: false, loading: DemoSkeleton }),
};

export function DemoLoader({ slug }: { slug: AppSlug }) {
  const Demo = demos[slug];
  return Demo ? <Demo /> : null;
}

export function hasLiveDemo(slug: AppSlug) {
  return slug in demos;
}
