import Link from "next/link";
import type { ComponentProps } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "highlight";
type Size = "sm" | "md" | "lg";

const base =
  // Press: a quick 0.97 squeeze that springs back. A trailing arrow steps right on hover.
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-[color,background-color,border-color,transform] duration-150 ease-spring active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_.lucide-arrow-right]:transition-transform [&_.lucide-arrow-right]:duration-200 [&_.lucide-arrow-right]:ease-spring hover:[&_.lucide-arrow-right]:translate-x-0.5";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover",
  secondary: "border border-border-input bg-bg text-fg hover:border-accent hover:text-accent",
  ghost: "text-fg hover:bg-surface-2",
  danger: "bg-danger text-white hover:brightness-90",
  highlight: "bg-highlight text-on-highlight hover:brightness-95",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-11 px-4 text-sm sm:h-10",
  lg: "h-12 px-6 text-base",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

export function Button({ variant, size, loading, className, children, disabled, ...rest }: ButtonProps) {
  return (
    <button
      className={buttonClasses(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size };

export function ButtonLink({ variant, size, className, ...rest }: ButtonLinkProps) {
  return <Link className={buttonClasses(variant, size, className)} {...rest} />;
}
