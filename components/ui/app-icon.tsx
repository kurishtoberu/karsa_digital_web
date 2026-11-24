import Image from "next/image";
import { Boxes, Users, ShoppingCart, Warehouse, Fingerprint, ChartNoAxesCombined, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export type AppSlug = "inventory" | "crm" | "pos" | "wms" | "absensi" | "ringkasin";

/** `image`: the product's own logo mark, shown instead of the generic icon. */
export const appVisual: Record<AppSlug, { icon: LucideIcon; text: string; bg: string; solid: string; image?: string }> = {
  inventory: { icon: Boxes, text: "text-app-inventory", bg: "bg-app-inventory/12", solid: "bg-app-inventory" },
  crm: { icon: Users, text: "text-app-crm", bg: "bg-app-crm/12", solid: "bg-app-crm" },
  pos: { icon: ShoppingCart, text: "text-app-pos", bg: "bg-app-pos/12", solid: "bg-app-pos" },
  wms: { icon: Warehouse, text: "text-app-wms", bg: "bg-app-wms/12", solid: "bg-app-wms" },
  absensi: { icon: Fingerprint, text: "text-app-absensi", bg: "bg-app-absensi/12", solid: "bg-app-absensi", image: "/apps/teng-mark.png" },
  ringkasin: { icon: ChartNoAxesCombined, text: "text-app-ringkasin", bg: "bg-app-ringkasin/12", solid: "bg-app-ringkasin" },
};

const sizes = { sm: "size-8 rounded-sm [&>svg]:size-4", md: "size-11 rounded-md [&>svg]:size-5", lg: "size-14 rounded-lg [&>svg]:size-7" };

export function AppIcon({ slug, size = "md", className }: { slug: AppSlug; size?: keyof typeof sizes; className?: string }) {
  const v = appVisual[slug];
  const Icon = v.icon;
  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center", v.bg, v.text, sizes[size], className)} aria-hidden>
      {v.image ? <Image src={v.image} alt="" width={64} height={64} className="size-[78%] object-contain" /> : <Icon />}
    </span>
  );
}
