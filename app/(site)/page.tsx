import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, MousePointerClick, MessagesSquare, Rocket } from "lucide-react";
import { HeroComposition } from "@/components/site/app-preview";
import { HeroCarousel } from "@/components/site/hero-carousel";
import { apps, industryLabel, type Industry } from "@/content/apps";
import { company, siteDescription, siteUrl } from "@/content/company";
import { AppCard } from "@/components/site/app-card";
import { StepsLine } from "@/components/site/steps-line";
import { AppIcon } from "@/components/ui/app-icon";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import Link from "next/link";

const industries: Industry[] = ["retail", "fnb", "distribusi", "manufaktur", "jasa"];

export const metadata: Metadata = {
  alternates: siteUrl ? { canonical: `${siteUrl}/` } : undefined,
  openGraph: {
    siteName: company.name,
    title: `${company.name}: Aplikasi Bisnis Siap Coba`,
    description: siteDescription,
    url: siteUrl ? `${siteUrl}/` : undefined,
    locale: "id_ID",
    type: "website",
  },
};

const steps = [
  { icon: MousePointerClick, title: "Coba demo", body: "Buka aplikasi dengan data contoh. Tanpa daftar, tanpa kartu kredit.", image: "/illustrations/try-demo.webp", height: 597 },
  { icon: MessagesSquare, title: "Konsultasi", body: "Ceritakan proses bisnis Anda. Kami sarankan aplikasi dan alur yang pas.", image: "/illustrations/consultation.webp", height: 643 },
  { icon: Rocket, title: "Implementasi", body: "Kami siapkan data awal, melatih tim Anda, dan mendampingi sampai berjalan.", image: "/illustrations/onboarding.webp", height: 572 },
];

export default function HomePage() {
  const showcase = apps.filter((a) => a.media && a.demo.status === "live");
  const home = siteUrl ? `${siteUrl}/` : null;
  const searchMetadata = home && {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: company.name, alternateName: "Karsa Digital", url: home },
      { "@type": "Organization", name: company.name, url: home, logo: `${home}icon.png`, description: siteDescription },
    ],
  };
  return (
    <>
      {searchMetadata && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(searchMetadata).replace(/</g, "\\u003c") }} />}
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-on-ink">
        <div className="pointer-events-none absolute -right-40 -top-40 size-[36rem] rounded-full bg-accent/30 blur-3xl" aria-hidden />
        <div className="relative mx-auto grid max-w-[1200px] items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:py-24">
          <div>
            <Badge tone="live">
              {apps.length} aplikasi · {apps.filter((a) => a.demo.status === "live").length} sudah bisa dicoba
            </Badge>
            <h1 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-display">
              Aplikasi bisnis yang bisa Anda <span className="text-highlight">coba dulu</span>.
            </h1>
            <p className="mt-5 max-w-xl text-base text-on-ink-muted sm:text-lg sm:font-normal">
              Pantau usaha dengan Ringkasin!, kelola stok dengan Karsa Inventory, dan catat kehadiran dengan Teng! Absen.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/apps/ringkasin/demo" variant="highlight" size="lg">
                Coba demo Ringkasin!
              </ButtonLink>
              <ButtonLink
                href="/apps/inventory/demo"
                size="lg"
                className="border border-on-ink-muted/40 bg-transparent text-on-ink hover:bg-ink-2"
              >
                Coba demo Inventory
              </ButtonLink>
              <ButtonLink
                href="/apps/absensi/demo"
                size="lg"
                className="border border-on-ink-muted/40 bg-transparent text-on-ink hover:bg-ink-2"
              >
                Coba demo Absensi
              </ButtonLink>
            </div>
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Daftar aplikasi">
              {apps.map((a) => (
                <li key={a.slug}>
                  <Link
                    href={`/apps/${a.slug}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink-2 bg-ink-2/60 py-1 pl-1 pr-3 sm:min-h-0 text-sm font-semibold transition-colors hover:border-accent-on-ink"
                  >
                    <span className="rounded-full bg-bg">
                      <AppIcon slug={a.slug} size="sm" className="rounded-full" />
                    </span>
                    {a.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <HeroCarousel
            slides={showcase.map((a) => ({ name: a.name, desktop: a.media!.hero, phone: a.media!.heroPhone, href: `/apps/${a.slug}/demo` }))}
            className="lg:-mr-10"
          />
        </div>
      </section>

      {/* Apps */}
      <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent">Aplikasi</p>
          <h2 className="mt-3 text-xl font-bold sm:text-2xl sm:font-extrabold">Tiga aplikasi, mulai dari yang paling Anda butuhkan</h2>
          <p className="mt-3 text-fg-muted">Setiap aplikasi bisa dipakai sendiri. Tambah aplikasi lain kapan saja saat bisnis Anda bertumbuh.</p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {apps.map((a) => (
            <AppCard key={a.slug} app={a} />
          ))}
        </div>
      </section>

      {/* Product showcase */}
      <section className="border-t border-border bg-surface">
        <div className="mx-auto max-w-[1200px] space-y-24 px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent">Lihat lebih dekat</p>
            <h2 className="mt-3 text-xl font-bold sm:text-2xl sm:font-extrabold">Lihat langsung tampilannya</h2>
            <p className="mt-3 text-fg-muted">Semua layar di bawah diambil dari demo yang bisa Anda buka sendiri sekarang.</p>
          </div>
          {showcase.map((a, i) => (
            <div key={a.slug} className="grid items-center gap-10 lg:grid-cols-[1fr_1.35fr]">
              <div className={i % 2 === 1 ? "lg:order-2" : undefined}>
                <div className="flex items-center gap-3">
                  <AppIcon slug={a.slug} size="lg" />
                  <div>
                    {a.brand && <p className="text-xs font-bold text-fg-muted">{a.brand} by Karsa</p>}
                    <h3 className="text-lg font-bold">{a.shortName}</h3>
                  </div>
                </div>
                <p className="mt-4 text-xl font-bold">{a.tagline}</p>
                <ul className="mt-5 space-y-2.5">
                  {a.demo.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                      {h}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-wrap gap-3">
                  <ButtonLink href={`/apps/${a.slug}/demo`}>
                    Coba demo {a.shortName} <ArrowRight className="size-4" aria-hidden />
                  </ButtonLink>
                  <ButtonLink href={`/apps/${a.slug}`} variant="secondary">
                    Lihat fitur
                  </ButtonLink>
                </div>
              </div>
              <HeroComposition desktop={a.media!.hero} phone={a.media!.heroPhone} label={a.name} href={`/apps/${a.slug}/demo`} />
            </div>
          ))}
        </div>
      </section>

      {/* By industry */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent">Per industri</p>
          <h2 className="mt-3 text-xl font-bold sm:text-2xl sm:font-extrabold">Kombinasi yang sering dipakai</h2>
          <div className="mt-8">
            <Tabs
              label="Industri"
              items={industries.map((ind) => ({
                id: ind,
                label: industryLabel[ind],
                content: (
                  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {apps
                      .filter((a) => a.industries.includes(ind))
                      .map((a) => (
                        <li key={a.slug}>
                          <Link
                            href={`/apps/${a.slug}`}
                            className="flex h-full items-start gap-3 rounded-lg border border-border bg-bg p-4 hover:border-accent"
                          >
                            <AppIcon slug={a.slug} />
                            <span>
                              <span className="block font-bold">{a.shortName}</span>
                              <span className="mt-0.5 block text-sm text-fg-muted">{a.tagline}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                  </ul>
                ),
              }))}
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent">Cara kerja</p>
        <h2 className="mt-3 text-xl font-bold sm:text-2xl sm:font-extrabold">Dari coba sampai jalan, tiga langkah</h2>
        <StepsLine count={steps.length} />
        <ol className="mt-10 grid gap-6 md:mt-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-lg border border-border p-6">
              <Image src={s.image} alt="" width={960} height={s.height} className="mb-5 aspect-[16/10] w-full rounded-md bg-accent-soft/40 object-contain p-2" />
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-md bg-accent-soft text-accent">
                  <s.icon className="size-5" aria-hidden />
                </span>
                <span className="text-sm font-bold text-fg-muted">Langkah {i + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="mt-2 text-sm text-fg-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* CTA */}
      {/* Same max width and side padding as the other sections, so the box lines up with their content. */}
      <section className="mx-auto w-full max-w-[1200px] px-4 pb-20 sm:px-6">
        <div className="grid overflow-hidden rounded-xl bg-ink text-on-ink lg:grid-cols-[1fr_auto]">
          <div className="p-8 sm:p-12">
            <h2 className="text-xl font-bold">Penasaran rasanya? Semua demo sudah bisa dibuka sekarang.</h2>
            <p className="mt-2 text-on-ink-muted">Data contoh tersimpan di browser Anda dan bisa di-reset kapan saja.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/apps/" variant="highlight" size="lg">
              Pilih demo <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/contact" size="lg" className="border border-on-ink-muted/40 bg-transparent text-on-ink hover:bg-ink-2">
              Bicara dengan tim
            </ButtonLink>
          </div>
          </div>
          <Image src="/illustrations/demo-launch.webp" alt="" width={960} height={720} className="hidden w-80 self-center lg:mr-12 lg:block" />
        </div>
      </section>
    </>
  );
}
