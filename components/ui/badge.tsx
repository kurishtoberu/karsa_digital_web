import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "accent" | "success" | "warning" | "danger" | "live";

const tones: Record<Tone, string> = {
  neutral: "bg-surface-2 text-fg-muted",
  accent: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  live: "bg-highlight text-on-highlight",
};

/** `pulse`: the live dot pulses softly three times, then rests. */
export function Badge({ tone = "neutral", pulse, children, className }: { tone?: Tone; pulse?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone], className)}>
      {tone === "live" && <span className={cn("size-1.5 rounded-full bg-on-highlight", pulse && "motion-safe:animate-[k-pulse-dot_1.6s_ease-in-out_3]")} aria-hidden />}
      {children}
    </span>
  );
}
