import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Package, Wallet, TrendingUp, Search } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AppIcon } from "@/components/ui/app-icon";
import { apps } from "@/content/apps";
import { InputField, SelectField, TextareaField, Checkbox } from "@/components/ui/field";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { DataTable } from "@/components/ui/data-table";
import { InteractiveDemo } from "./interactive";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const swatches: { name: string; cls: string; fg?: string }[] = [
  { name: "accent · Samudra", cls: "bg-accent", fg: "text-on-accent" },
  { name: "accent-hover", cls: "bg-accent-hover", fg: "text-on-accent" },
  { name: "accent-soft", cls: "bg-accent-soft", fg: "text-accent" },
  { name: "highlight · Kunyit", cls: "bg-highlight", fg: "text-on-highlight" },
  { name: "ink", cls: "bg-ink", fg: "text-on-ink" },
  { name: "ink-2", cls: "bg-ink-2", fg: "text-on-ink" },
  { name: "bg", cls: "bg-bg border border-border" },
  { name: "surface", cls: "bg-surface" },
  { name: "surface-2", cls: "bg-surface-2" },
  { name: "danger", cls: "bg-danger", fg: "text-white" },
  { name: "success", cls: "bg-success", fg: "text-white" },
  { name: "warning", cls: "bg-warning", fg: "text-white" },
];

type Row = { sku: string; name: string; stock: number; min: number };
const rows: Row[] = [
  { sku: "KP-001", name: "Kopi Arabika Gayo 250g", stock: 42, min: 10 },
  { sku: "KP-002", name: "Gula Aren Cair 1L", stock: 6, min: 12 },
  { sku: "KP-003", name: "Susu UHT 1L", stock: 0, min: 24 },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-5 border-t border-border pt-10">
      <h2 className="text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

export default function DesignPage() {
  return (
    <main className="mx-auto w-full max-w-[1200px] space-y-12 px-4 py-12 sm:px-6">
      <header>
        <Badge tone="accent">Design system</Badge>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight">Karsa Digital Nusantara</h1>
        <p className="mt-2 max-w-2xl text-fg-muted">
          Palet &ldquo;Samudra &amp; Kunyit&rdquo;: teal laut dalam untuk aksi utama, kunyit untuk sorotan, slate
          dingin untuk netral. Semua pasangan teks lolos WCAG AA.
        </p>
      </header>

      <Section title="Warna">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {swatches.map((s) => (
            <div key={s.name} className={`flex h-20 items-end rounded-md p-3 text-xs font-semibold ${s.cls} ${s.fg ?? "text-fg"}`}>
              {s.name}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-4">
          {apps.map((a) => (
            <div key={a.slug} className="flex items-center gap-2 text-sm font-semibold">
              <AppIcon slug={a.slug} /> {a.name}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Tipografi">
        <div className="space-y-3">
          <p className="text-display font-extrabold tracking-tight">Display 56</p>
          <p className="text-2xl font-extrabold tracking-tight">2xl 40: Aplikasi bisnis siap coba</p>
          <p className="text-xl font-bold">xl 28: Kelola stok tanpa spreadsheet</p>
          <p className="text-lg font-semibold">lg 20: Subjudul section</p>
          <p className="text-base">base 16: Teks paragraf untuk penjelasan fitur dan manfaat.</p>
          <p className="text-sm text-fg-muted">sm 14: teks pendukung, label, sel tabel.</p>
          <p className="text-xs font-medium text-fg-muted">xs 12: badge, caption</p>
          <p className="font-mono text-sm">mono: SKU KP-001 · Rp 125.000</p>
        </div>
      </Section>

      <Section title="Button">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Coba demo</Button>
          <Button variant="secondary">Minta penawaran</Button>
          <Button variant="ghost">Batal</Button>
          <Button variant="danger">Hapus</Button>
          <Button loading>Mengirim</Button>
          <Button disabled>Nonaktif</Button>
          <Button size="sm">Kecil</Button>
          <Button size="lg">Besar</Button>
          <ButtonLink href="/design" variant="secondary">
            Link sebagai tombol
          </ButtonLink>
        </div>
        <div className="flex flex-wrap gap-3 rounded-lg bg-ink p-6">
          <Button variant="highlight" size="lg">
            Coba demo gratis
          </Button>
          <span className="self-center text-sm text-on-ink-muted">Tombol highlight di band ink</span>
        </div>
      </Section>

      <Section title="Badge">
        <div className="flex flex-wrap gap-2">
          <Badge>Netral</Badge>
          <Badge tone="accent">Operasional</Badge>
          <Badge tone="success">Lunas</Badge>
          <Badge tone="warning">Stok rendah</Badge>
          <Badge tone="danger">Habis</Badge>
          <Badge tone="live">Live demo</Badge>
        </div>
      </Section>

      <Section title="Card / App card">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {apps.slice(0, 3).map((a) => (
            <Card key={a.slug} variant="interactive" className="p-6">
              <div className="flex items-start justify-between">
                <AppIcon slug={a.slug} size="lg" />
                <Badge tone="live">Live demo</Badge>
              </div>
              <h3 className="mt-4 text-lg font-bold">{a.name}</h3>
              <p className="mt-1 text-sm text-fg-muted">Deskripsi singkat satu kalimat tentang manfaat app.</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="Stat card">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Total SKU" value="1.284" icon={Package} delta={{ value: "12% vs bulan lalu", direction: "up" }} />
          <StatCard label="Penjualan hari ini" value="Rp 8.450.000" icon={Wallet} delta={{ value: "3% vs kemarin", direction: "down" }} />
          <StatCard label="Deal aktif" value="37" icon={TrendingUp} />
        </div>
      </Section>

      <Section title="Form">
        <Card className="grid gap-5 p-6 sm:grid-cols-2">
          <InputField label="Nama lengkap" placeholder="Budi Santoso" required />
          <InputField label="Email kerja" type="email" defaultValue="budi@" error="Format email belum benar" required />
          <InputField label="Nomor WhatsApp" type="tel" placeholder="08xx xxxx xxxx" hint="Kami hubungi dalam 1 hari kerja" />
          <SelectField
            label="Aplikasi yang diminati"
            placeholder="Pilih aplikasi"
            options={apps.map((a) => ({ value: a.slug, label: a.name }))}
          />
          <TextareaField className="sm:col-span-2" label="Pertanyaan" maxLength={500} hint="Maks. 500 karakter" />
          <Checkbox className="sm:col-span-2" label="Saya setuju data saya diproses sesuai Kebijakan Privasi." />
          <InputField label="Nonaktif" disabled defaultValue="Tidak bisa diubah" />
        </Card>
      </Section>

      <Section title="Data table & empty state">
        <DataTable<Row>
          caption="Daftar produk"
          rows={rows}
          rowKey={(r) => r.sku}
          columns={[
            { key: "sku", header: "SKU", cell: (r) => <span className="font-mono text-xs">{r.sku}</span> },
            { key: "name", header: "Produk", cell: (r) => r.name },
            { key: "stock", header: "Stok", align: "right", cell: (r) => r.stock },
            {
              key: "status",
              header: "Status",
              cell: (r) =>
                r.stock === 0 ? <Badge tone="danger">Habis</Badge> : r.stock < r.min ? <Badge tone="warning">Rendah</Badge> : <Badge tone="success">Aman</Badge>,
            },
          ]}
        />
        <EmptyState
          icon={Search}
          title="Tidak ada aplikasi yang cocok"
          description="Coba kata kunci lain atau hapus filter kategori."
          action={<Button variant="secondary" size="sm">Hapus filter</Button>}
        />
      </Section>

      <Section title="Interaktif: modal, toast, tabs">
        <InteractiveDemo />
      </Section>
    </main>
  );
}
