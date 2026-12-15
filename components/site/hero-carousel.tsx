"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { HeroComposition } from "@/components/site/app-preview";
import type { Shot } from "@/content/apps";
import { cn } from "@/lib/cn";
import { useIndicator } from "@/lib/use-indicator";

type Slide = { name: string; desktop: Shot; phone?: Shot; href?: string };

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mq = matchMedia(REDUCED);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Cross-fades between app screenshots. Stops while the pointer or keyboard focus is inside it, stays stopped
 * after the pause button, and never moves for reduced-motion users.
 */
export function HeroCarousel({ slides, className }: { slides: Slide[]; className?: string }) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, () => matchMedia(REDUCED).matches, () => false);

  const running = !stopped && !reducedMotion;
  const { itemRefs, indicatorRef } = useIndicator(active, "pill");

  useEffect(() => {
    if (!running || hovered || focused) return;
    // Timeout keyed on `active`, so a manual pick restarts the 5s wait.
    const id = setTimeout(() => setActive((i) => (i + 1) % slides.length), 5000);
    return () => clearTimeout(id);
  }, [active, running, hovered, focused, slides.length]);

  const pill = "inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold transition-[color,background-color] sm:h-8 sm:px-3 sm:text-xs";

  return (
    <div
      className={className}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className="grid">
        {slides.map((s, i) => (
          <div
            key={s.name}
            className={cn("col-start-1 row-start-1 self-center transition-opacity duration-700", i === active ? "opacity-100" : "pointer-events-none opacity-0")}
            aria-hidden={i !== active}
            inert={i !== active}
          >
            <HeroComposition desktop={s.desktop} phone={s.phone} label={s.name} href={s.href} priority={i === 0} />
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        {!reducedMotion && (
          <button
            type="button"
            onClick={() => setStopped((v) => !v)}
            aria-label={stopped ? "Putar pergantian tampilan" : "Jeda pergantian tampilan"}
            className={cn(pill, "w-11 justify-center bg-ink-2/60 px-0 text-on-ink-muted hover:text-on-ink sm:w-8 sm:px-0")}
          >
            {stopped ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
          </button>
        )}
        <div className="relative flex flex-wrap justify-center gap-2" role="group" aria-label="Pilih tampilan aplikasi">
          {/* The yellow pill behind the picked app: slides to the new pick with a light spring. */}
          <span
            ref={indicatorRef}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 rounded-full bg-highlight opacity-0 transition-[transform,width,height] duration-300 ease-spring"
          />
          {slides.map((s, i) => (
            <button
              key={s.name}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              type="button"
              onClick={() => setActive(i)}
              aria-pressed={i === active}
              className={cn(pill, "relative", i === active ? "text-on-highlight" : "bg-ink-2/60 text-on-ink-muted hover:text-on-ink")}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
