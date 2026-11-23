import type { Metadata } from "next";
import { ArrowRight, Eye, Handshake, Layers, MapPin, ShieldCheck, Sprout } from "lucide-react";
import { apps, industryLabel } from "@/content/apps";
import { company } from "@/content/company";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Tentang kami",
  description: "Karsa Digital Nusantara membangun aplikasi bisnis yang bisa dicoba sebelum dibeli.",
};

const stats = [
  { value: 2026, label: "Tahun berdiri" },
  { value: apps.length, label: "Aplikasi bisnis" },
  { value: apps.filter((a) => a.demo.status === "live").length, label: "Demo siap dicoba" },
  { value: Object.keys(industryLabel).length, label: "Sektor industri" },
];

const values = [
  { icon: Eye, title: "Transparan sejak awal", body: "Demo terbuka tanpa daftar. Anda melihat produk yang sebenarnya, bukan sekadar presentasi." },
  { icon: MapPin, title: "Dibuat untuk Indonesia", body: "Rupiah, QRIS, WhatsApp, dan cara kerja usaha lokal sudah menjadi bawaan, bukan tambahan." },
  { icon: Layers, title: "Tumbuh bertahap", body: "Mulai dari satu aplikasi, lalu tambahkan modul lain ketika bisnis Anda siap." },
];

const team = [
  { name: "Christoffel Lumban Gaol", role: "Head of Product & Director" },
  { name: "Teguh Risdiyanto", role: "Chief Technology Officer" },
];

const commitments = [
  { icon: Handshake, title: "Pendampingan implementasi", body: "Kami bantu menyiapkan data awal dan melatih tim Anda sampai aplikasi benar-benar dipakai." },
  { icon: ShieldCheck, title: "Data milik Anda", body: "Data usaha Anda adalah milik Anda. Kami menjaganya dan tidak menjualnya kepada pihak lain." },
  { icon: Sprout, title: "Terus berkembang", body: "Masukan dari pengguna menjadi dasar pengembangan fitur berikutnya." },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-on-ink">
        <div className="pointer-events-none absolute -right-40 -top-40 size-[36rem] rounded-full bg-accent/30 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:py-24">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent-on-ink">Tentang kami</p>
          <h1 className="mt-4 max-w-3xl text-2xl font-extrabold tracking-tight sm:text-display">
            Software bisnis yang <span className="text-highlight">jujur</span> dan mudah dicoba.
          </h1>
          <p className="mt-5 max-w-2xl text-base text-on-ink-muted sm:text-lg">
            {company.name} membangun aplikasi operasional, penjualan, dan SDM untuk usaha kecil hingga menengah di
            Indonesia.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto grid max-w-[1200px] gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent">Cerita kami</p>
          <h2 className="mt-3 text-xl font-bold sm:text-2xl sm:font-extrabold">Karsa berarti niat yang kuat</h2>
        </div>
        <div className="space-y-4 text-fg-muted sm:text-lg">
          <p>
            Banyak pemilik usaha diminta membayar software sebelum sempat mencobanya. Hasilnya sering mengecewakan:
            aplikasi terlalu rumit, tidak sesuai dengan cara kerja lokal, atau mahal untuk skala usaha yang masih
            bertumbuh.
          </p>
          <p>
            Niat kami sederhana: membuat software yang bisa Anda coba lebih dulu, mudah dipahami tim Anda, dan
            dirancang untuk cara berbisnis di Indonesia. Karena itu setiap aplikasi kami hadir dengan demo yang bisa
            dibuka langsung, tanpa daftar dan tanpa kartu kredit.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-surface">
        <dl className="mx-auto grid max-w-[1200px] gap-8 px-4 py-12 grid-cols-2 lg:grid-cols-4 sm:px-6">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="text-sm font-semibold text-fg-muted">{s.label}</dt>
              <dd className="mt-1 text-display font-extrabold tracking-tight">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent">Nilai kami</p>
        <h2 className="mt-3 text-xl font-bold sm:text-2xl sm:font-extrabold">Prinsip yang kami pegang</h2>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {values.map((v) => (
            <li key={v.title} className="rounded-lg border border-border p-6">
              <span className="flex size-10 items-center justify-center rounded-md bg-accent-soft text-accent">
                <v.icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-lg font-bold">{v.title}</h3>
              <p className="mt-2 text-sm text-fg-muted">{v.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Team */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent">Tim kami</p>
          <h2 className="mt-3 text-xl font-bold sm:text-2xl sm:font-extrabold">Orang di balik Karsa</h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:max-w-3xl">
            {team.map((m) => (
              <li key={m.name} className="flex items-center gap-4 rounded-lg border border-border p-6">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent-soft text-lg font-extrabold text-accent" aria-hidden>
                  {m.name.split(" ").slice(0, 2).map((w) => w[0]).join("")}
                </span>
                <div>
                  <h3 className="font-bold">{m.name}</h3>
                  <p className="mt-1 text-sm text-fg-muted">{m.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Commitments */}
      <section className="border-t border-border bg-surface">
        <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent">Komitmen kami</p>
          <h2 className="mt-3 text-xl font-bold sm:text-2xl sm:font-extrabold">Bersama Anda setelah aplikasi dipasang</h2>
          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {commitments.map((c) => (
              <li key={c.title} className="flex gap-4">
                <c.icon className="mt-0.5 size-6 shrink-0 text-accent" aria-hidden />
                <div>
                  <h3 className="font-bold">{c.title}</h3>
                  <p className="mt-1 text-sm text-fg-muted">{c.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-20 sm:px-6">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 rounded-xl bg-ink p-8 text-on-ink sm:p-12 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-xl font-bold">Mari diskusikan kebutuhan bisnis Anda.</h2>
            <p className="mt-2 text-on-ink-muted">Ceritakan proses Anda, kami bantu pilih aplikasi dan alur yang paling pas.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/contact" variant="highlight" size="lg">
              Hubungi kami <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/apps" size="lg" className="border border-on-ink-muted/40 bg-transparent text-on-ink hover:bg-ink-2">
              Lihat aplikasi
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
