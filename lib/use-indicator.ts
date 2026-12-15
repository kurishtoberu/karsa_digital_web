"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Slides one indicator element (a pill behind the picked item, or a line under it) to the item at `active`.
 * Writes the indicator's style directly, so a pick costs no extra render. The first placement skips the
 * transition, so the indicator never flies in from the corner on load.
 *
 * The indicator must share the items' offset parent (give their container `relative`).
 */
export function useIndicator(active: number, mode: "pill" | "line") {
  const itemRefs = useRef<Array<HTMLElement | null>>([]);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  useLayoutEffect(() => {
    const ind = indicatorRef.current;
    if (!ind) return;
    const place = () => {
      const el = itemRefs.current[active];
      if (!el) return;
      const first = !placed.current;
      if (first) ind.style.transition = "none";
      ind.style.width = `${el.offsetWidth}px`;
      if (mode === "pill") ind.style.height = `${el.offsetHeight}px`;
      ind.style.transform = `translate(${el.offsetLeft}px, ${mode === "pill" ? el.offsetTop : 0}px)`;
      ind.style.opacity = "1";
      if (first) {
        void ind.offsetWidth; // commit the jump before the transition comes back
        ind.style.transition = "";
        placed.current = true;
      }
    };
    place();
    // Fonts arriving or a wrap at a new width move the items; follow them.
    const ro = new ResizeObserver(place);
    itemRefs.current.forEach((el) => el && ro.observe(el));
    if (ind.parentElement) ro.observe(ind.parentElement);
    return () => ro.disconnect();
  }, [active, mode]);

  return { itemRefs, indicatorRef };
}
