# Components: Karsa Digital Nusantara

Semua komponen memakai class token (`bg-surface`, `text-fg-muted`, `border-border`), tidak pernah hex mentah.
Ikon: Lucide (MIT). Font: Plus Jakarta Sans (OFL) + JetBrains Mono (OFL).
Kode primitive: `components/ui/`. Galeri: `/design` (noindex).

Pemetaan role → class Tailwind: `text` → `fg`, `text-muted` → `fg-muted`, selain itu sama dengan nama role.

## Palet "Samudra & Kunyit"

| role | hex | dipakai untuk |
| --- | --- | --- |
| accent (Samudra) | #0b6b66 | tombol utama, link, fokus, brand |
| highlight (Kunyit) | #f2b134 | badge "Live demo", sorotan di band gelap, CTA sekunder di hero gelap |
| ink | #0b1f2a | hero, footer, band CTA |
| app-* | biru, ungu, oranye, cyan, hijau | identitas tiap app (ikon, aksen kartu, sidebar demo) |

Kontras: 37 pasangan dicek, 0 gagal AA (`python replica/design/contrast.py replica/design/tokens.json`).

---

```
Button
  variants  primary (accent), secondary (outline), ghost, danger, highlight (untuk band ink)
  sizes     sm 32px, md 40px, lg 48px
  states    default, hover, active, focus-visible (ring 2px accent), disabled, loading (spinner + label tetap)
  tokens    bg accent / on-accent, radius md, font sm/600
  a11y      <button> asli; aria-busy saat loading; ButtonLink = <Link> dengan style yang sama
  used on   semua

Badge
  variants  neutral, accent, success, warning, danger, live (highlight + titik)
  tokens    *-soft bg + warna role sebagai teks, radius pill, xs/600
  used on   S03 kartu app, S05 status (stok rendah, deal won, terlambat)

Card
  variants  default (bg + border), muted (surface), interactive (hover border accent + shadow)
  tokens    radius lg, shadow card
  used on   S01, S03, S04, S05

AppIcon
  props     slug (inventory|crm|pos|wms|absensi), size sm/md/lg
  tokens    bg app-* tinted 12%, ikon app-*
  a11y      dekoratif (aria-hidden) kecuali berdiri sendiri
  used on   header mega-menu, S01, S03, S04, S05 sidebar

Field (Input, Textarea, Select, Checkbox)
  parts     label, control, hint, error
  states    default, hover, focus (ring accent), invalid (border danger + pesan), disabled
  tokens    border border-input (3.55:1), radius md, h 40px
  a11y      <label htmlFor>, aria-invalid, aria-describedby → hint/error, error diumumkan via role="alert"
  used on   S04 form singkat, S06 form kontak, S05 form demo

StatCard
  parts     label, value (xl/700, tabular-nums), delta (success/danger + ikon panah), ikon
  used on   S01 stats, S05 dashboard semua app

EmptyState
  parts     ikon, judul, deskripsi, aksi
  used on   S03 filter tanpa hasil, S05 tabel kosong (setelah hapus), pencarian

DataTable
  parts     header sticky, baris zebra-on-hover, sel angka rata kanan tabular-nums, slot aksi
  states    filled, empty (EmptyState), mobile (scroll horizontal di wrapper, bukan halaman)
  a11y      <table> asli, <th scope="col">, caption sr-only
  used on   S05 Inventory, CRM, POS riwayat, WMS, Absensi rekap

Tabs
  states    active (border-bottom accent, fg), inactive (fg-muted), focus
  a11y      role=tablist/tab/tabpanel, panah kiri/kanan, Home/End, aria-selected
  used on   S01 solusi per industri, S04 fitur, S05 sub-view

Modal
  impl      <dialog> native + showModal()
  states    open, closing; Esc dan klik backdrop menutup
  a11y      fokus terkunci (native), judul via aria-labelledby, fokus kembali ke pemicu
  used on   S05 tambah produk, bayar POS, detail deal

Toast
  variants  success, danger, info
  behavior  pojok kanan bawah (mobile: bawah tengah), hilang otomatis 4 detik, maks 3
  a11y      region aria-live="polite"
  used on   S05 semua aksi demo, S06 kirim form

Header / MegaMenu, Footer, WhatsAppFab, DemoShell, Timeline, LogoWall
  dibuat di /replica-build (komponen layout, bukan primitive)
```
