"use client";

import { useEffect, useRef } from "react";

/**
 * The line over the three "Cara kerja" cards (md and up), one dot above each card's centre. It draws itself once,
 * left to right, when the row comes into view; the cards themselves never hide or move. Reduced motion: it simply
 * appears (globals.css cuts every transition).
 */
export function StepsLine({ count }: { count: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.drawn = "";
        io.disconnect();
      },
      { threshold: 1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden className="group/line relative mt-10 hidden h-3 md:block">
      {/* From the first column's centre to the last one's: a column is (100% - 2 gaps of 1.5rem) / 3 wide. */}
      <span className="absolute inset-y-0 left-[calc((100%-3rem)/6)] right-[calc((100%-3rem)/6)] my-auto h-0.5 origin-left scale-x-0 rounded-full bg-accent/30 transition-transform duration-700 ease-k group-data-drawn/line:scale-x-100" />
      <div className="relative grid h-full grid-cols-3 gap-6">
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            className="mx-auto size-3 scale-0 rounded-full bg-accent ring-4 ring-bg transition-transform duration-300 ease-spring group-data-drawn/line:scale-100"
            style={{ transitionDelay: `${i * 300}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
