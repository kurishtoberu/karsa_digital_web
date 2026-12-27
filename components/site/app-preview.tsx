import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { AppContent, Shot } from "@/content/apps";
import { appVisual } from "@/components/ui/app-icon";
import { cn } from "@/lib/cn";

export function BrowserFrame({
  shot,
  label,
  priority,
  sizes = "(min-width: 1024px) 640px, 100vw",
  zoom,
  className,
}: {
  shot: Shot;
  label?: string;
  priority?: boolean;
  sizes?: string;
  /** Inside a link (`group`): the screen zooms 1.02 within its frame on hover. */
  zoom?: boolean;
  className?: string;
}) {
  return (
    <figure className={cn("overflow-hidden rounded-lg border border-border bg-bg shadow-pop", className)}>
      <div className="flex h-7 items-center gap-1.5 border-b border-border bg-surface-2 px-3" aria-hidden>
        <span className="size-2.5 rounded-full bg-danger/70" />
        <span className="size-2.5 rounded-full bg-highlight" />
        <span className="size-2.5 rounded-full bg-success/70" />
        {label && <span className="ml-3 truncate rounded-sm bg-bg px-2 text-[10px] font-medium text-fg-muted">{label}</span>}
      </div>
      <Image src={shot.src} alt={shot.alt} width={shot.w} height={shot.h} sizes={sizes} priority={priority} className={cn("block h-auto w-full", zoom && zoomClass)} />
    </figure>
  );
}

const zoomClass = "transition-transform duration-300 ease-k group-hover:scale-[1.02]";

export function PhoneFrame({ shot, priority, sizes = "240px", zoom, className }: { shot: Shot; priority?: boolean; sizes?: string; zoom?: boolean; className?: string }) {
  return (
    <figure className={cn("overflow-hidden rounded-[1.6rem] border-[6px] border-ink bg-ink shadow-pop", className)}>
      <Image src={shot.src} alt={shot.alt} width={shot.w} height={shot.h} sizes={sizes} priority={priority} className={cn("block h-auto w-full rounded-[1.1rem]", zoom && zoomClass)} />
    </figure>
  );
}

/** Abstract, clearly-labelled preview for apps without a real screen yet. Never a fake screenshot. */
export function PlaceholderPreview({ app, className }: { app: AppContent; className?: string }) {
  const v = appVisual[app.slug];
  return (
    <div className={cn("relative overflow-hidden rounded-lg border border-border bg-bg", className)} aria-hidden>
      <div className="flex h-7 items-center gap-1.5 border-b border-border bg-surface-2 px-3">
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
      </div>
      <div className="grid grid-cols-[22%_1fr] gap-3 p-3">
        <div className="space-y-2">
          <div className={cn("h-3 w-3/4 rounded-sm", v.solid, "opacity-70")} />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-2 rounded-sm bg-surface-2" />
          ))}
        </div>
        <div className="space-y-2.5">
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-8 rounded-sm border border-border p-1.5">
                <div className={cn("h-1.5 w-1/2 rounded-sm", v.bg)} />
                <div className="mt-1.5 h-2 w-3/4 rounded-sm bg-surface-2" />
              </div>
            ))}
          </div>
          <div className="flex h-14 items-end gap-1.5 rounded-sm border border-border p-2">
            {[40, 70, 55, 85, 60, 95, 75].map((h, i) => (
              <div key={i} className={cn("flex-1 rounded-t-sm", v.solid, "opacity-60")} style={{ height: `${h}%` }} />
            ))}
          </div>
          {[0, 1].map((i) => (
            <div key={i} className="h-2 rounded-sm bg-surface-2" />
          ))}
        </div>
      </div>
      <span className="absolute bottom-2 right-2 rounded-full bg-bg/90 px-2 py-0.5 text-[10px] font-semibold text-fg-muted shadow-card">
        Pratinjau segera
      </span>
    </div>
  );
}

/**
 * Browser + optional overlapping phone. Under `sm` the phone screen shows alone: a desktop shot shrunk to a phone's
 * width is unreadable. With `href` the whole composition links to the demo, says so with a badge, and zooms 1.02 on hover.
 */
export function HeroComposition({
  desktop,
  phone,
  label,
  priority,
  href,
  className,
}: {
  desktop: Shot;
  phone?: Shot;
  label: string;
  priority?: boolean;
  href?: string;
  className?: string;
}) {
  const zoom = Boolean(href);
  const body = !phone ? (
    <div className="relative">
      <BrowserFrame shot={desktop} label={label} priority={priority} zoom={zoom} />
      {href && <DemoBadge className="right-2 top-[3px]" />}
    </div>
  ) : (
    <>
      <div className="relative mx-auto w-[62%] max-w-60 sm:hidden">
        <PhoneFrame shot={phone} priority={priority} sizes="60vw" zoom={zoom} />
        {href && <DemoBadge className="-right-3 -top-3" />}
      </div>
      <div className="relative hidden pb-10 pl-14 sm:block">
        <BrowserFrame shot={desktop} label={label} priority={priority} zoom={zoom} />
        <PhoneFrame shot={phone} priority={priority} className="absolute bottom-0 left-0 w-[28%] min-w-24" sizes="(min-width: 1024px) 200px, 30vw" zoom={zoom} />
        {href && <DemoBadge className="right-2 top-[3px]" />}
      </div>
    </>
  );
  if (!href) return <div className={cn("relative", className)}>{body}</div>;
  return (
    <Link href={href} aria-label={`Coba demo ${label}`} className={cn("group relative block rounded-lg", className)}>
      {body}
    </Link>
  );
}

/** Tells the visitor the screen is a live demo they can open, not a picture. */
function DemoBadge({ className }: { className?: string }) {
  return (
    <span className={cn("pointer-events-none absolute z-10 in-[[inert]]:hidden", className)}>
      <Badge tone="live" pulse>
        Demo interaktif
      </Badge>
    </span>
  );
}

export function AppThumb({ app, className }: { app: AppContent; className?: string }) {
  if (!app.media)
    return (
      <div className={cn("aspect-[16/10] overflow-hidden bg-surface p-4 pb-0", className)}>
        <PlaceholderPreview app={app} className="rounded-b-none border-b-0" />
      </div>
    );
  return (
    <div className={cn("relative aspect-[16/10] overflow-hidden bg-surface", className)}>
      <Image
        src={app.media.hero.src}
        alt=""
        fill
        sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
        className="object-cover object-left-top"
      />
      {app.media.heroPhone && (
        <div className="absolute bottom-3 right-3 w-[22%] overflow-hidden rounded-md border-[3px] border-ink shadow-pop">
          <Image src={app.media.heroPhone.src} alt="" width={app.media.heroPhone.w} height={app.media.heroPhone.h} sizes="100px" className="block h-auto w-full" />
        </div>
      )}
    </div>
  );
}
