"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, FlaskConical, RotateCcw, Send } from "lucide-react";
import { AppIcon, type AppSlug } from "@/components/ui/app-icon";
import { Button, ButtonLink } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";

export type DemoView = { id: string; label: string; icon: LucideIcon };

export function DemoShell({
  slug,
  appName,
  views,
  active,
  onChange,
  onReset,
  actions,
  children,
}: {
  slug: AppSlug;
  appName: string;
  views: DemoView[];
  active: string;
  onChange: (id: string) => void;
  onReset: () => void;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const toast = useToast();
  const current = views.find((v) => v.id === active);

  return (
    <div className="flex min-h-dvh flex-col bg-surface lg:flex-row">
      {/* Sidebar (desktop) / top bar (mobile) */}
      <aside className="border-b border-border bg-bg lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:py-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <AppIcon slug={slug} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{appName}</p>
              <p className="text-xs text-fg-muted">PT Maju Bersama</p>
            </div>
          </div>
          <Link href={`/apps/${slug}`} className="inline-flex size-11 items-center justify-center rounded-md text-fg-muted hover:bg-surface hover:text-fg lg:hidden" aria-label="Keluar dari demo">
            <ArrowLeft className="size-5" aria-hidden />
          </Link>
        </div>

        <nav aria-label="Menu demo" className="overflow-x-auto px-2 pb-2 lg:flex-1 lg:overflow-visible lg:pb-0">
          <ul className="flex gap-1 lg:flex-col">
            {views.map((v) => {
              const on = v.id === active;
              return (
                <li key={v.id}>
                  <button
                    type="button"
                    onClick={() => onChange(v.id)}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "flex w-full items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2 text-sm max-lg:min-h-11 font-semibold transition-colors",
                      on ? "bg-accent-soft text-accent" : "text-fg-muted hover:bg-surface hover:text-fg",
                    )}
                  >
                    <v.icon className="size-4" aria-hidden />
                    {v.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div data-demo-chrome className="hidden space-y-2 border-t border-border p-4 lg:block">
          <ButtonLink href={`/apps/${slug}#penawaran`} size="sm" className="w-full">
            <Send className="size-4" aria-hidden /> Pakai untuk bisnis saya
          </ButtonLink>
          <Button variant="ghost" size="sm" className="w-full" onClick={() => setConfirmReset(true)}>
            <RotateCcw className="size-4" aria-hidden /> Reset demo
          </Button>
          <Link href={`/apps/${slug}`} className="flex items-center justify-center gap-1.5 py-1 text-xs font-semibold text-fg-muted hover:text-fg">
            <ArrowLeft className="size-3.5" aria-hidden /> Keluar dari demo
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div data-demo-chrome className="flex flex-wrap items-center justify-between gap-2 bg-highlight px-4 py-2 text-xs font-semibold text-on-highlight sm:px-6">
          <span className="inline-flex items-center gap-1.5">
            <FlaskConical className="size-4" aria-hidden /> Mode demo: data fiktif, tersimpan hanya di browser Anda.
          </span>
          <span className="flex items-center gap-3 lg:hidden">
            <button type="button" onClick={() => setConfirmReset(true)} className="inline-flex min-h-11 items-center underline">
              Reset
            </button>
            <Link href={`/apps/${slug}#penawaran`} className="inline-flex min-h-11 items-center underline">
              Minta penawaran
            </Link>
          </span>
        </div>

        <header className="flex flex-wrap items-center justify-between gap-3 px-4 pb-2 pt-6 sm:px-6">
          <h1 className="text-xl font-bold">{current?.label}</h1>
          {actions && <div className="flex flex-wrap gap-2 max-lg:[&>*]:h-11">{actions}</div>}
        </header>

        <main className="flex-1 px-4 pb-16 pt-4 sm:px-6">{children}</main>
      </div>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset data demo?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                onReset();
                setConfirmReset(false);
                toast("Data demo dikembalikan ke awal", "info");
              }}
            >
              Reset
            </Button>
          </>
        }
      >
        <p className="text-sm text-fg-muted">Semua perubahan yang Anda buat di demo ini akan dihapus dan data contoh dikembalikan seperti semula.</p>
      </Modal>
    </div>
  );
}
