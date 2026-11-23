# Architecture: Karsa Digital Nusantara App Hub (pola situs dari eDOT, plus live demo)

Apps fase 1: **Inventory, CRM, POS, Warehouse System (WMS), Absensi**.
Sumber: `replica/recon.md`, `replica/features.csv`.

## Prinsip

1. **Situs marketing = statis.** Konten app ada di file TypeScript (`content/apps.ts`). Untuk menambah app cukup menambah satu objek. Tidak perlu CMS dulu.
2. **Demo = 100% di browser.** Tidak ada login dan tidak ada backend. Data contoh di-seed dari file, perubahan disimpan di `localStorage`, dan ada tombol "Reset demo". Demo tidak bisa rusak, dan pengunjung tidak bisa saling melihat data. Biaya server pun nol.
3. **Satu perusahaan fiktif untuk semua demo** ("PT Maju Bersama", toko & gudang di Bandung). POS menjual produk yang sama dengan yang ada di Inventory/WMS, dan pelanggannya juga muncul di CRM. Demo terasa seperti satu ekosistem. Penyimpanan tiap demo tetap terpisah supaya sederhana.
4. **Satu-satunya data server: lead.** Form "Minta demo / penawaran" disimpan ke Postgres dan dikirim ke email tim.

## Stack

| layer | choice | why |
| --- | --- | --- |
| web | Next.js 16 App Router + TypeScript (sudah terpasang) | sudah ada; SSG untuk halaman app, client components untuk demo |
| styling | Tailwind 4 + tokens dari `/replica-design` | sudah terpasang |
| demo state | React `useReducer` + `localStorage` per app, tanpa library | data kecil, tanpa dependensi tambahan |
| charts (demo) | Recharts | dashboard Inventory/POS/CRM butuh grafik ringan |
| database | Postgres di Neon (Vercel Marketplace) | gratis di skala nol, cukup untuk tabel lead |
| ORM | Drizzle | ringan, SQL-first, migrasi sederhana |
| auth | **tidak ada** di fase 1 | situs publik; lead dilihat di email/DB console. Admin panel nanti pakai Auth.js |
| email | Resend | notifikasi lead ke tim + auto-reply ke pengunjung |
| anti-spam | Cloudflare Turnstile + honeypot + rate limit di DB | form publik pasti diserang bot |
| payments | tidak ada | penjualan lewat sales/WhatsApp, sama seperti eDOT |
| jobs | tidak ada | belum dibutuhkan |
| hosting | Vercel | bawaan Next.js, preview per branch |
| analytics | Vercel Analytics + event custom (`demo_opened`, `lead_submitted`) | mengukur funnel demo → lead |

## Struktur folder

```
app/
  layout.tsx                    header, footer, floating WhatsApp, font, metadata dasar
  page.tsx                      S01 home
  apps/
    page.tsx                    S03 katalog (?category=)
    [slug]/
      page.tsx                  S04 detail app (generateStaticParams)
      opengraph-image.tsx       OG image per app
      demo/
        layout.tsx              S05 demo shell (sidebar, banner, reset), tanpa header situs
        page.tsx                memuat <DemoApp slug> (client)
  contact/page.tsx              S06 (?app=)
  about/page.tsx                S07
  privacy/page.tsx, terms/page.tsx   S10
  sitemap.ts, robots.ts
  actions/lead.ts               server action submitLead
components/
  site/                         Header, MegaMenu, Footer, WhatsAppFab, AppCard, LeadForm ...
  demo/                         DemoShell, DataTable, StatCard, Modal, Toast, EmptyState ...
content/
  apps.ts                       App[] (sumber tunggal katalog + detail)
  industries.ts, company.ts     (kontak, sosial, stats, milestone)
demos/
  seed/company.ts               data bersama: produk, pelanggan, karyawan, lokasi
  inventory/  crm/  pos/  wms/  absensi/
    seed.ts  reducer.ts  App.tsx  views/*.tsx
  store.ts                      useDemoStore(slug, seed, reducer): load/save/reset localStorage
lib/db/ schema.ts  index.ts     Drizzle + Neon
```

Catatan Next 16: `params`/`searchParams` adalah Promise (`await params`), dan middleware sekarang bernama `proxy.ts` (belum dibutuhkan).

## Model konten (TypeScript, bukan DB)

```ts
type App = {
  slug: 'inventory' | 'crm' | 'pos' | 'wms' | 'absensi'
  name: string; tagline: string; description: string
  category: 'operasional' | 'penjualan' | 'sdm'
  industries: ('retail' | 'fnb' | 'distribusi' | 'manufaktur')[]
  icon: string; accent: string                 // token warna per app
  features: { icon: string; title: string; body: string; image?: string }[]
  benefits: { icon: string; title: string; body: string }[]
  pricing?: { plan: string; priceIdr: number; strikeIdr?: number; unit: 'bulan' | 'tahun'; items: string[]; note?: string }
  demo: { status: 'live' | 'soon'; views: { id: string; label: string }[] }
  related: App['slug'][]
}
```

## Data demo per app

Semua ID berupa string, uang dalam **rupiah integer**, waktu ISO string UTC dan ditampilkan dalam Asia/Jakarta.

| app | entitas | views (sidebar demo) | aksi interaktif utama |
| --- | --- | --- | --- |
| Inventory | Product, Category, StockMovement (in/out/adjust), Supplier | Dashboard, Produk, Pergerakan stok, Supplier, Laporan | tambah produk, stok masuk/keluar, alert stok minimum, ekspor CSV |
| CRM | Contact, Company, Deal (stage), Activity (call/meet/note) | Dashboard, Kontak, Pipeline (kanban), Aktivitas | drag deal antar stage, tambah kontak, catat aktivitas |
| POS | Product (shared), Order, OrderItem, Payment (tunai/QRIS/debit), Shift | Kasir, Riwayat transaksi, Shift, Laporan | keranjang, diskon, bayar dan kembalian, struk (print preview), tutup shift. **Penjualan mengurangi stok POS lokal** |
| WMS | Warehouse, Location (rak/bin), Inbound (PO receipt), Outbound (pick/pack), StockByLocation | Dashboard, Penerimaan, Penyimpanan (peta rak), Picking, Stock opname | terima barang → put-away ke bin → pick order → kirim |
| Absensi | Employee, Shift, Attendance (in/out, lokasi simulasi), LeaveRequest | Clock-in (tampilan HP), Rekap harian, Cuti, Laporan bulanan | clock-in/out (lokasi & selfie **disimulasikan**, tanpa akses kamera/GPS), ajukan dan setujui cuti |

`useDemoStore`: key `karsa-demo:{slug}:v{seedVersion}`. Menaikkan `seedVersion` otomatis membuang data lama. Akses `localStorage` dibungkus try/catch; jika gagal, demo tetap jalan di memori.

## Schema

Tables: 2. Access rules: **data-layer checks**. Tidak ada user login; hanya server action yang menulis, dan tidak ada route publik untuk membaca. Lihat `replica/schema.sql`.

## API

| method path | does | who | input | output | flow |
| --- | --- | --- | --- | --- | --- |
| GET `/` | home | publik | – | SSG | F01, F03 |
| GET `/apps` | katalog + filter | publik | `?category=` | SSG + filter client | F01 |
| GET `/apps/[slug]` | detail app | publik | slug ∈ content | SSG (`generateStaticParams`), 404 jika tidak dikenal | F01, F02 |
| GET `/apps/[slug]/demo` | demo interaktif | publik | slug, `?view=` | SSG shell + client app | F01 |
| GET `/contact` | form lead | publik | `?app=`, `?source=` | SSG + client form | F02 |
| POST action `submitLead` | validasi (zod), cek Turnstile + honeypot, rate limit, insert `leads`, kirim 2 email | publik (divalidasi di server) | name, email, phone, company, employees, app_slug, message ≤500, source_page | `{ok:true}` atau `{ok:false, fieldErrors}` | F02 |
| GET `/about`, `/privacy`, `/terms` | statis | publik | – | SSG | – |
| GET `/sitemap.xml`, `/robots.txt` | SEO | publik | – | generated | – |
| link `wa.me/{nomor}?text=` | WhatsApp prefilled per halaman | publik | nama app | – | F04 |

Webhooks in: tidak ada. Webhooks out: tidak ada (opsional nanti: lead ke Google Sheets/HubSpot).
Jobs: tidak ada. Pembersihan `lead_rate_limits` dilakukan inline (hapus baris > 1 hari saat insert).

## The parts that bite

- **Hydration demo:** `localStorage` hanya ada di client. Render seed default di server, lalu load state tersimpan di `useEffect`. Atau render demo dengan `dynamic(..., { ssr:false })` dan skeleton. Jika tidak, terjadi hydration mismatch.
- **Zona waktu:** Absensi dan laporan harian harus dihitung di `Asia/Jakarta`, bukan zona browser. Tanggal "hari ini" dibandingkan memakai `Intl.DateTimeFormat('id-ID', {timeZone:'Asia/Jakarta'})`.
- **Data seed basi:** seed dengan tanggal tetap terlihat usang setelah sebulan. Buat seed relatif terhadap hari ini (`daysAgo(3)`) saat pertama dibuat.
- **Uang:** rupiah integer, format `Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0})`. Jangan mencampur "Rp"/"IDR" seperti eDOT.
- **Spam lead:** form publik → Turnstile + honeypot + max 5 submit/IP/jam. IP di-hash (SHA-256 + salt), tidak disimpan mentah.
- **Idempotency:** double-click submit → tombol disabled saat pending + `client_request_id` unik di tabel.
- **Privasi (UU PDP):** lead adalah data pribadi. Tampilkan checkbox persetujuan dan link kebijakan privasi, dan siapkan proses hapus atas permintaan.
- **Email deliverability:** domain pengirim wajib diverifikasi di Resend (SPF/DKIM). Auto-reply jangan memuat isi pesan pengunjung, supaya tidak dipakai untuk spam relay.
- **Demo di HP:** POS dan Absensi paling sering dicoba di ponsel. Layout demo wajib responsif; Absensi didesain mobile-first.
- **Multi-tenancy / realtime / offline:** tidak berlaku di fase 1. Baru relevan jika app dijual sebagai SaaS sungguhan (lihat "Nanti").

## Build order

1. **Vertical slice** (bukti jalur penuh, tampilan masih kasar):
   rebrand → `content/apps.ts` (5 app) → S03 `/apps` → S04 `/apps/inventory` → S05 demo Inventory (Produk + stok masuk/keluar + reset) → S06 form lead tersimpan ke `leads` + email.
   Tables: `leads`, `lead_rate_limits`. Routes: `/apps`, `/apps/[slug]`, `/apps/[slug]/demo`, `/contact`, `submitLead`.
2. **Must-haves:**
   - Situs: header + mega-menu, mobile drawer, home baru (hero dengan CTA demo), footer, WhatsApp FAB, metadata.
   - Demo shell lengkap (banner, reset, empty state, toast, mobile).
   - Demo POS dan CRM, lalu WMS dan Absensi (urutan berdasarkan daya jual).
3. **Should-haves:** tab industri di home, benefits + pricing card, about, stats/logo klien asli, SEO/OG per app, analytics funnel, bahasa EN.
4. **Could-haves:** artikel, karier, booking jadwal demo call, halaman help.
5. **Fixes dari `/replica-entrepreneur`**, setelah dijalankan.

## Nanti (bukan fase 1)

Jika app ingin dijual sebagai SaaS sungguhan (multi-tenant): Postgres dengan `org_id` + RLS di setiap tabel, Auth.js/Supabase Auth, billing. Itu proyek terpisah per app. Situs hub ini cukup diberi tautan "Masuk" ke masing-masing app.
