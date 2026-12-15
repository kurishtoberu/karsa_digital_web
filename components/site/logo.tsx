import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({ onDark = false, className }: { onDark?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex min-h-11 items-center gap-2 rounded-sm", className)} aria-label="Karsa Digital Nusantara, beranda">
      <Image src="/logo-mark.png" alt="" width={28} height={40} priority className="h-10 w-7 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className={cn("text-base font-extrabold tracking-tight", onDark ? "text-on-ink" : "text-fg")}>Karsa</span>
        <span className={cn("text-[10px] font-semibold uppercase tracking-[0.18em]", onDark ? "text-on-ink-muted" : "text-fg-muted")}>
          Digital Nusantara
        </span>
      </span>
    </Link>
  );
}
