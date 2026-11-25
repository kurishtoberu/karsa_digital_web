"use client";

import Image from "next/image";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { DayStatus, RequestStatus } from "./model";
import { dayStatusLabel, requestStatusLabel } from "./model";

type ChipKind = "present" | "late" | "leave" | "visit" | "absent" | "pending";

const chipCls: Record<ChipKind, string> = {
  present: "bg-success-soft text-success",
  late: "bg-warning-soft text-warning",
  leave: "bg-teng-soft text-teng-navy",
  visit: "bg-accent-soft text-accent",
  absent: "bg-danger-soft text-danger",
  pending: "bg-surface-2 text-fg-muted",
};

const dayKind: Record<DayStatus, ChipKind> = {
  present: "present",
  late: "late",
  absent: "absent",
  leave: "leave",
  sick: "leave",
  visit: "visit",
  day_off: "pending",
};

export function Chip({ kind, children, className }: { kind: ChipKind; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-teng px-2 py-0.5 text-xs font-semibold", chipCls[kind], className)}>
      {children}
    </span>
  );
}

export function DayChip({ status }: { status: DayStatus | null }) {
  if (!status) return <Chip kind="pending">Belum absen</Chip>;
  return <Chip kind={dayKind[status]}>{dayStatusLabel[status]}</Chip>;
}

export function RequestChip({ status }: { status: RequestStatus }) {
  return <Chip kind={status === "approved" ? "present" : status === "rejected" ? "absent" : "late"}>{requestStatusLabel[status]}</Chip>;
}

export function dayDotClass(status: DayStatus | null) {
  if (!status) return "";
  return {
    present: "bg-success",
    late: "bg-warning",
    absent: "bg-danger",
    leave: "bg-teng-navy",
    sick: "bg-teng-navy",
    visit: "bg-accent",
    day_off: "bg-border",
  }[status];
}

type TBtnProps = ComponentProps<"button"> & { variant?: "primary" | "outline" | "danger" | "ghost"; block?: boolean };

export function TButton({ variant = "primary", block, className, ...rest }: TBtnProps) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-teng px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teng-navy",
        variant === "primary" && "border border-teng-navy bg-teng-navy text-white hover:bg-teng-dark",
        variant === "outline" && "border border-border bg-bg text-fg hover:bg-surface",
        variant === "danger" && "border border-danger bg-bg text-danger hover:bg-danger-soft",
        variant === "ghost" && "text-teng-navy hover:bg-teng-soft",
        block && "w-full",
        className,
      )}
      {...rest}
    />
  );
}

export function TCard({ className, ...rest }: ComponentProps<"div">) {
  return <div className={cn("rounded-teng border border-teng-line bg-bg", className)} {...rest} />;
}

export const tInput =
  "block w-full rounded-teng border border-border-input bg-bg px-3.5 py-2.5 text-[15px] text-fg focus:border-teng-navy focus:outline-2 focus:outline-teng-navy/30 aria-[invalid=true]:border-danger";

export function TField({ label, htmlFor, error, hint, children }: { label: string; htmlFor: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-fg">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-fg-muted">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return (
    <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-teng-soft text-xs font-bold text-teng-navy", className)} aria-hidden>
      {initials}
    </span>
  );
}

export function TengWordmark({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-lg font-bold tracking-tight", onDark ? "text-white" : "text-[#262626]")}>
      <Image src="/apps/teng-mark.png" alt="" width={28} height={28} className="size-7" />
      Teng! Absen
    </span>
  );
}
