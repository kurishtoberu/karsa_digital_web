"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X, ArrowRight } from "lucide-react";
import { apps } from "@/content/apps";
import { AppIcon } from "@/components/ui/app-icon";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "./logo";
import { cn } from "@/lib/cn";

const links = [
  { href: "/custom", label: "Custom Apps" },
  { href: "/about", label: "Tentang" },
  { href: "/contact", label: "Kontak" },
];

function AppMenuList({ onNavigate }: { onNavigate?: () => void }) {
  // 12px corners: the menu panel's 24px minus its 12px padding.
  return (
    <ul className="grid gap-1 sm:grid-cols-2">
      {apps.map((a) => (
        <li key={a.slug}>
          <Link
            href={`/apps/${a.slug}`}
            onClick={onNavigate}
            className="flex items-start gap-3 rounded-[12px] p-3 transition-colors hover:bg-surface"
          >
            <AppIcon slug={a.slug} />
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-sm font-bold text-fg">
                {a.shortName}
                {a.demo.status === "live" && <Badge tone="live">Demo</Badge>}
              </span>
              <span className="mt-0.5 block text-xs text-fg-muted">{a.tagline}</span>
            </span>
          </Link>
        </li>
      ))}
      <li>
        <Link
          href="/apps"
          onClick={onNavigate}
          className="flex h-full items-center gap-2 rounded-[12px] p-3 text-sm font-semibold text-accent hover:bg-accent-soft"
        >
          Lihat semua aplikasi <ArrowRight className="size-4" aria-hidden />
        </Link>
      </li>
    </ul>
  );
}

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function onDown(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    const close = () => setDrawerOpen(false);
    // The dimmed page behind the drawer takes no focus. From `md` up the drawer is hidden, so it must close there.
    const behind = [...(headerRef.current?.parentElement?.children ?? [])].filter((el) => el !== headerRef.current);
    behind.forEach((el) => el.toggleAttribute("inert", true));
    const desktop = matchMedia("(min-width: 48rem)");
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      behind.forEach((el) => el.toggleAttribute("inert", false));
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur">
      <a href="#konten" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-on-accent">
        Lewati ke konten
      </a>
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav aria-label="Utama" className="hidden items-center gap-1 md:flex">
          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="menu-aplikasi"
              onClick={() => setMenuOpen((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-semibold transition-colors hover:bg-surface",
                isActive("/apps") ? "text-accent" : "text-fg",
              )}
            >
              Aplikasi <ChevronDown className={cn("size-4 transition-transform", menuOpen && "rotate-180")} aria-hidden />
            </button>
            {menuOpen && (
              <div id="menu-aplikasi" className="absolute left-1/2 top-full mt-2 w-[min(40rem,90vw)] origin-top -translate-x-1/2 motion-safe:animate-[k-menu-in_180ms_var(--ease-k)] rounded-xl border border-border bg-bg p-3 shadow-pop">
                <AppMenuList onNavigate={() => setMenuOpen(false)} />
              </div>
            )}
          </div>
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-semibold transition-colors hover:bg-surface",
                isActive(l.href) ? "text-accent" : "text-fg",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Phones get "Coba demo" in the bottom bar (whatsapp-fab.tsx). max-sm: beats the button's own inline-flex. */}
          <ButtonLink href="/apps/" className="max-sm:hidden">
            Coba demo
          </ButtonLink>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-md text-fg hover:bg-surface md:hidden"
            aria-label={drawerOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={drawerOpen}
            aria-controls="drawer-menu"
            onClick={() => setDrawerOpen((v) => !v)}
          >
            {drawerOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>

      {drawerOpen && (
        <>
        {/* Escape and the menu button close it too, so this is for pointers only. */}
        <div className="absolute inset-x-0 top-full h-dvh bg-ink/50 md:hidden" onClick={() => setDrawerOpen(false)} aria-hidden />
        <div id="drawer-menu" className="absolute inset-x-0 top-full origin-top-right motion-safe:animate-[k-menu-in_180ms_var(--ease-k)] max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-bg px-4 pb-6 pt-3 md:hidden">
          <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-fg-muted">Aplikasi</p>
          <AppMenuList onNavigate={() => setDrawerOpen(false)} />
          <nav aria-label="Menu seluler" className="mt-3 flex flex-col border-t border-border pt-3">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setDrawerOpen(false)} className="rounded-md px-3 py-3 text-base font-semibold text-fg hover:bg-surface">
                {l.label}
              </Link>
            ))}
          </nav>
          <ButtonLink href="/apps/" className="mt-4 w-full" onClick={() => setDrawerOpen(false)}>
            Coba demo
          </ButtonLink>
        </div>
        </>
      )}
    </header>
  );
}
