"use client";

import { useEffect, useState } from "react";
import { HeroComposition } from "@/components/site/app-preview";
import type { Shot } from "@/content/apps";
import { cn } from "@/lib/cn";

type Slide = { name: string; desktop: Shot; phone?: Shot };

/** Cross-fades between app screenshots; pauses on hover and stays still for reduced-motion users. */
export function HeroCarousel({ slides, className }: { slides: Slide[]; className?: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Timeout keyed on `active`, so a manual pick restarts the 5s wait.
    const id = setTimeout(() => setActive((i) => (i + 1) % slides.length), 5000);
    return () => clearTimeout(id);
  }, [active, paused, slides.length]);

  return (
    <div className={className} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="grid">
        {slides.map((s, i) => (
          <div
            key={s.name}
            className={cn("col-start-1 row-start-1 self-center transition-opacity duration-700", i === active ? "opacity-100" : "pointer-events-none opacity-0")}
            aria-hidden={i !== active}
            inert={i !== active}
          >
            <HeroComposition desktop={s.desktop} phone={s.phone} label={s.name} priority={i === 0} />
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-2" role="group" aria-label="Pilih tampilan aplikasi">
        {slides.map((s, i) => (
          <button
            key={s.name}
            type="button"
            onClick={() => setActive(i)}
            aria-pressed={i === active}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
              i === active ? "bg-highlight text-on-highlight" : "bg-ink-2/60 text-on-ink-muted hover:text-on-ink",
            )}
          >
            {s.name}
          </button>
        ))}
      </div>
    </div>
  );
}
