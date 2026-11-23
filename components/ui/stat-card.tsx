import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "./card";
import { cn } from "@/lib/cn";

export function StatCard({
  label,
  value,
  delta,
  icon: Icon,
}: {
  label: string;
  value: string;
  delta?: { value: string; direction: "up" | "down"; good?: boolean };
  icon?: LucideIcon;
}) {
  const good = delta ? (delta.good ?? delta.direction === "up") : false;
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-fg-muted">{label}</p>
        {Icon && <Icon className="size-5 text-fg-muted" aria-hidden />}
      </div>
      <p className="mt-2 text-xl font-bold tabular-nums text-fg">{value}</p>
      {delta && (
        <p className={cn("mt-1 inline-flex items-center gap-1 text-xs font-semibold", good ? "text-success" : "text-danger")}>
          {delta.direction === "up" ? <ArrowUpRight className="size-3.5" aria-hidden /> : <ArrowDownRight className="size-3.5" aria-hidden />}
          {delta.value}
        </p>
      )}
    </Card>
  );
}
