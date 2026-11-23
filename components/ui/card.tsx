import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type CardProps = ComponentProps<"div"> & { variant?: "default" | "muted" | "interactive" };

export function Card({ variant = "default", className, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border",
        variant === "muted" ? "border-transparent bg-surface" : "border-border bg-bg shadow-card",
        variant === "interactive" &&
          "transition duration-200 ease-k hover:border-accent hover:shadow-pop focus-within:border-accent",
        className,
      )}
      {...rest}
    />
  );
}
