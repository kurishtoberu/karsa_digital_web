import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { AppContent } from "@/content/apps";
import { categoryLabel } from "@/content/apps";
import { AppIcon } from "@/components/ui/app-icon";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AppThumb } from "./app-preview";

export function AppCard({ app }: { app: AppContent }) {
  return (
    <Card variant="interactive" className="group relative flex h-full flex-col overflow-hidden">
      <div className="relative border-b border-border">
        <AppThumb app={app} className="transition-transform duration-300 ease-k group-hover:scale-[1.02]" />
        {/* Sits on the divider, so it never covers the screenshot. */}
        <span className="absolute -bottom-2.5 left-6">
          {app.demo.status === "live" ? <Badge tone="live">Live demo</Badge> : <Badge className="bg-bg/90">Demo segera</Badge>}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-3">
          <AppIcon slug={app.slug} />
          <div>
            {app.brand && <p className="text-xs font-bold text-fg-muted">{app.brand}</p>}
            <h3 className="text-lg font-bold leading-tight">
              <Link href={`/apps/${app.slug}`} className="card-link after:absolute after:inset-0 after:rounded-lg">
                {app.shortName}
              </Link>
            </h3>
          </div>
        </div>
        <p className="mt-3 text-sm font-semibold text-fg">{app.tagline}</p>
        <p className="mt-2 line-clamp-3 text-sm text-fg-muted">{app.description}</p>
        <div className="mt-auto flex items-center justify-between pt-6">
          <Badge tone="neutral">{categoryLabel[app.category]}</Badge>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-accent">
            Lihat detail <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </div>
    </Card>
  );
}
