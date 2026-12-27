import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FlaskConical } from "lucide-react";
import { apps, getApp } from "@/content/apps";
import { AppIcon } from "@/components/ui/app-icon";
import { ButtonLink } from "@/components/ui/button";
import { DemoLoader } from "@/components/demo/demo-loader";

export const dynamicParams = false;

export function generateStaticParams() {
  return apps.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const app = getApp(slug);
  if (!app) return {};
  return {
    title: `Demo ${app.shortName}`,
    description: `Coba ${app.name} langsung di browser dengan data contoh. Tanpa daftar.`,
  };
}

export default async function DemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const app = getApp(slug);
  if (!app) notFound();

  if (app.demo.status !== "live") {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-surface px-4">
        <div className="max-w-md text-center">
          <AppIcon slug={app.slug} size="lg" className="mx-auto" />
          <p className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-highlight px-3 py-1 text-xs font-semibold text-on-highlight">
            <FlaskConical className="size-3.5" aria-hidden /> Sedang disiapkan
          </p>
          <h1 className="mt-4 text-xl font-bold">Demo {app.shortName} belum tersedia</h1>
          <p className="mt-3 text-fg-muted">
            Kami sedang menyiapkan demo interaktifnya. Sementara itu, tim kami bisa menunjukkan {app.name} lewat demo terpandu.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href={`/apps/${app.slug}#penawaran`}>Minta demo terpandu</ButtonLink>
            <ButtonLink href="/apps/ringkasin/demo" variant="secondary">
              Coba demo Ringkasin!
            </ButtonLink>
          </div>
          <ButtonLink href={`/apps/${app.slug}`} variant="ghost" size="sm" className="mt-4">
            Kembali ke {app.shortName}
          </ButtonLink>
        </div>
      </main>
    );
  }

  return <DemoLoader slug={app.slug} />;
}
