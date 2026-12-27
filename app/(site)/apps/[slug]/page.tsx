import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Check, CheckCircle2, PlayCircle } from "lucide-react";
import { apps, getApp, formatIdr, categoryLabel } from "@/content/apps";
import { AppIcon, appVisual } from "@/components/ui/app-icon";
import { Badge } from "@/components/ui/badge";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AppCard } from "@/components/site/app-card";
import { BrowserFrame, HeroComposition, PhoneFrame, PlaceholderPreview } from "@/components/site/app-preview";
import { WhatsAppCta } from "@/components/site/whatsapp-cta";

export const dynamicParams = false;

export function generateStaticParams() {
  return apps.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const app = getApp(slug);
  if (!app) return {};
  return { title: app.shortName, description: `${app.tagline} ${app.description}` };
}

export default async function AppDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const app = getApp(slug);
  if (!app) notFound();

  const live = app.demo.status === "live";
  const demoHighlights = live ? "Yang bisa Anda coba di demo" : "Yang akan ada di demo";
  const related = app.related.map(getApp).filter((item) => item !== undefined);

  return (
    <>
      {/* Hero */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:py-20">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <AppIcon slug={app.slug} size="lg" />
              <Badge>{categoryLabel[app.category]}</Badge>
              {live ? <Badge tone="live">Live demo</Badge> : <Badge>Demo segera</Badge>}
            </div>
            {app.brand && (
              <p className="mt-5 text-sm font-semibold text-fg-muted">
                <span className={`font-extrabold ${appVisual[app.slug].text}`}>{app.brand}</span> by Karsa Digital Nusantara
              </p>
            )}
            <h1 className={app.brand ? "mt-1 text-2xl font-extrabold tracking-tight" : "mt-5 text-2xl font-extrabold tracking-tight"}>
              {app.name}
            </h1>
            <p className="mt-3 text-lg font-semibold">{app.tagline}</p>
            <p className="mt-3 max-w-xl text-fg-muted">{app.description}</p>
            {app.media && (
              <p className="mt-6 text-xs font-bold uppercase tracking-wide text-fg-muted">
                {demoHighlights}
              </p>
            )}
            {app.media && (
              <ul className="mt-3 grid gap-2 sm:grid-cols-2" aria-label={demoHighlights}>
                {app.demo.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                    {h}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              {live ? (
                <ButtonLink href={`/apps/${app.slug}/demo`} size="lg">
                  <PlayCircle className="size-5" aria-hidden /> Coba demo sekarang
                </ButtonLink>
              ) : (
                <ButtonLink href="#penawaran" size="lg" variant={app.productUrl ? "secondary" : "primary"}>
                  Minta demo terpandu
                </ButtonLink>
              )}
              {app.productUrl && <ButtonLink href={app.productUrl} variant="secondary" size="lg">Buka aplikasi</ButtonLink>}
              <ButtonLink href="#penawaran" variant="secondary" size="lg">
                Minta penawaran
              </ButtonLink>
            </div>
          </div>

          {app.media ? (
            <HeroComposition desktop={app.media.hero} phone={app.media.heroPhone} label={app.name} href={live ? `/apps/${app.slug}/demo` : undefined} priority className="self-center" />
          ) : (
            <div className="space-y-4 self-start">
              <PlaceholderPreview app={app} />
              <Card className="p-6">
                <h2 className="text-sm font-bold uppercase tracking-wide text-fg-muted">
                  {demoHighlights}
                </h2>
                <ul className="mt-4 space-y-3">
                  {app.demo.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-3 text-sm">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                      {h}
                    </li>
                  ))}
                </ul>
                {app.demo.status === "soon" && (
                  <p className="mt-5 rounded-md bg-accent-soft px-3 py-2 text-xs font-medium text-accent">
                    Demo interaktif sedang disiapkan. Sementara itu, tim kami bisa menunjukkan langsung.
                  </p>
                )}
              </Card>
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6">
        <h2 className="text-xl font-bold">Fitur utama</h2>
        <ul
          className={
            app.features.length % 4 === 0 && app.features.length % 3 !== 0
              ? "mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
              : "mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          }
        >
          {app.features.map((f) => (
            <li key={f.title} className="rounded-lg border border-border p-6">
              <h3 className="font-bold">{f.title}</h3>
              <p className="mt-2 text-sm text-fg-muted">{f.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Gallery */}
      {app.media && (
        <section className="border-t border-border bg-surface">
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">Lihat tampilannya</h2>
              </div>
              {live && (
                <ButtonLink href={`/apps/${app.slug}/demo`} variant="secondary">
                  <PlayCircle className="size-4" aria-hidden /> Buka demonya
                </ButtonLink>
              )}
            </div>
            {app.media.gallery.some((g) => g.kind === "phone") && (
              <ul className="mt-8 mx-auto grid grid-cols-2 gap-6 sm:grid-cols-3 lg:max-w-3xl">
                {app.media.gallery
                  .filter((g) => g.kind === "phone")
                  .map((g) => (
                    <li key={g.src}>
                      <PhoneFrame shot={g} sizes="(min-width: 640px) 240px, 45vw" />
                      {g.caption && <p className="mt-3 text-center text-sm text-fg-muted">{g.caption}</p>}
                    </li>
                  ))}
              </ul>
            )}
            <ul className="mt-8 grid gap-8 md:grid-cols-2">
              {app.media.gallery
                .filter((g) => g.kind === "desktop")
                .map((g) => (
                  <li key={g.src}>
                    {g.mobile && <PhoneFrame shot={g.mobile} sizes="60vw" className="mx-auto w-[62%] max-w-60 sm:hidden" />}
                    <BrowserFrame shot={g} sizes="(min-width: 768px) 580px, 100vw" className={g.mobile ? "hidden sm:block" : undefined} />
                    {g.caption && <p className="mt-3 text-center text-sm text-fg-muted sm:text-left">{g.caption}</p>}
                  </li>
                ))}
            </ul>
          </div>
        </section>
      )}

      {/* Benefits */}
      <section className="overflow-hidden bg-ink text-on-ink">
        <div className={app.media?.illustration ? "mx-auto grid max-w-[1200px] gap-8 px-4 pt-16 sm:px-6 lg:grid-cols-[1.4fr_1fr]" : "mx-auto max-w-[1200px] px-4 py-16 sm:px-6"}>
          <div className={app.media?.illustration ? "lg:pb-16" : undefined}>
          <h2 className="text-xl font-bold">Manfaat untuk bisnis Anda</h2>
          <ul className={app.media?.illustration ? "mt-8 grid gap-8 sm:grid-cols-2" : "mt-8 grid gap-8 md:grid-cols-3"}>
            {app.benefits.map((b) => (
              <li key={b.title}>
                <Check className="size-6 text-accent-on-ink" aria-hidden />
                <h3 className="mt-3 font-bold">{b.title}</h3>
                <p className="mt-2 text-sm text-on-ink-muted">{b.body}</p>
              </li>
            ))}
          </ul>
          </div>
          {app.media?.illustration && (
            <Image src={app.media.illustration.src} alt="" width={app.media.illustration.w} height={app.media.illustration.h}
              className="mx-auto w-full max-w-sm self-center pb-12 lg:max-w-md" />
          )}
        </div>
      </section>

      {/* Pricing + form */}
      <section
        id="penawaran"
        // One plan (or none): plan and quote card side by side; two plans: plans in a row, quote card below.
        className={`mx-auto grid max-w-[1200px] scroll-mt-20 gap-8 px-4 py-16 sm:px-6 ${(app.pricing?.length ?? 0) < 2 ? "lg:grid-cols-2" : ""}`}
      >
        <div>
          <h2 className="text-xl font-bold">Harga & penawaran</h2>
          {app.pricing ? (
            <>
              <div className={app.pricing.length > 1 ? "mt-6 grid gap-5 md:grid-cols-2" : "mt-6"}>
                {app.pricing.map((plan) => {
                  const discount =
                    plan.priceIdr && plan.compareAtIdr && plan.compareAtIdr > plan.priceIdr
                      ? Math.round((1 - plan.priceIdr / plan.compareAtIdr) * 100)
                      : 0;
                  return (
                    <Card
                      key={plan.plan}
                      className={plan.featured ? "flex flex-col border-accent bg-accent-soft/40 p-6 ring-1 ring-accent sm:p-8" : "flex flex-col p-6 sm:p-8"}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-bold uppercase tracking-wide text-accent">{plan.plan}</p>
                        {discount > 0 ? (
                          <span className="rounded-full bg-highlight px-2.5 py-0.5 text-xs font-bold text-on-highlight">Hemat {discount}%</span>
                        ) : plan.featured ? (
                          <Badge tone="accent">Semua fitur</Badge>
                        ) : null}
                      </div>

                      <div className="mt-4">
                        {plan.priceIdr === null ? (
                          <p className="text-xl font-extrabold">Sesuai penawaran</p>
                        ) : plan.priceIdr === 0 ? (
                          <p className="text-xl font-extrabold">Gratis</p>
                        ) : (
                          <>
                            {plan.compareAtIdr && (
                              <p className="text-sm text-fg-muted">
                                Harga normal <s className="tabular-nums">{formatIdr(plan.compareAtIdr)}</s>
                              </p>
                            )}
                            <p className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5">
                              {plan.priceFrom && <span className="text-sm font-semibold text-fg-muted">Mulai</span>}
                              <span className="text-3xl font-extrabold tracking-tight tabular-nums">{formatIdr(plan.priceIdr)}</span>
                              {plan.unit && <span className="text-sm text-fg-muted">/ {plan.unit}</span>}
                            </p>
                          </>
                        )}
                        {plan.summary && <p className="mt-2 text-sm text-fg-muted">{plan.summary}</p>}
                      </div>

                      <ul className="mt-6 space-y-3 border-t border-border pt-6">
                        {plan.items.map((i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm">
                            <span className="mt-px inline-flex size-4.5 shrink-0 items-center justify-center rounded-full bg-accent-soft">
                              <Check className="size-3 text-accent" strokeWidth={3} aria-hidden />
                            </span>
                            {i}
                          </li>
                        ))}
                      </ul>

                      <div className="mt-auto pt-7">
                        {app.signupUrl ? (
                          <a href={`${app.signupUrl}?paket=${plan.plan.toLowerCase()}`} className={buttonClasses(plan.featured ? "primary" : "secondary", "md", "w-full")}>
                            Daftar &amp; bayar {plan.plan}
                          </a>
                        ) : (
                          <a href="#form-penawaran" className={buttonClasses(plan.featured ? "primary" : "secondary", "md", "w-full")}>
                            {plan.priceIdr === null || plan.priceFrom ? "Minta penawaran harga" : `Pilih ${plan.plan}`}
                          </a>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
              {app.pricingNote && <p className="mt-4 text-sm text-fg-muted">{app.pricingNote}</p>}
            </>
          ) : (
            <p className="mt-4 text-fg-muted">
              Harga disesuaikan dengan jumlah pengguna dan kebutuhan integrasi. Hubungi kami, kami kirimkan penawaran dalam 1 hari kerja.
            </p>
          )}
        </div>
        <Card id="form-penawaran" className={`${(app.pricing?.length ?? 0) < 2 ? "self-start lg:mt-[52px]" : ""} grid scroll-mt-24 items-center gap-6 overflow-hidden p-6 sm:p-8 md:grid-cols-[1fr_auto]`}>
          <div className="max-w-md">
            <h3 className="text-lg font-bold">Minta penawaran {app.shortName}</h3>
            <p className="mt-1 text-sm text-fg-muted">Ceritakan kebutuhan usaha Anda. Kami kirim penawaran lewat WhatsApp atau email.</p>
            <div className="mt-6">
              <WhatsAppCta text={`Halo Karsa, saya ingin minta penawaran ${app.name}.`} />
            </div>
          </div>
          {app.media?.character && (
            <Image src={app.media.character.src} alt="" width={app.media.character.w} height={app.media.character.h} className="mx-auto hidden w-72 md:block lg:w-96" />
          )}
        </Card>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="border-t border-border bg-surface">
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6">
            <h2 className="text-xl font-bold">Sering dipakai bersama</h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <AppCard app={r} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
