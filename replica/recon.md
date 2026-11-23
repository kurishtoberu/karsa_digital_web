# Recon map: eDOT Business (web, marketing site)

Scope: pola situs company + ekosistem produk eDOT (home, katalog produk, halaman detail produk, about, contact/lead form). **Bukan** aplikasi SaaS-nya (esuite, ShareCRM, dll).
For: Karsa Digital Nusantara, sebuah situs "app hub" yang menampilkan banyak aplikasi, masing-masing **bisa dicoba lewat demo**.
Date: 2026-11-16

> Clean-room: yang diambil hanya struktur, alur, dan pola UX. Logo, gambar, copy, nama produk, dan klien eDOT tidak dipakai.

## Sources

| # | source | URL | notes |
| --- | --- | --- | --- |
| 1 | marketing home | https://edot.id/en | struktur section, nav, footer, daftar 12 produk |
| 2 | product page (dengan pricing) | https://edot.id/en/products/esuite | template produk: hero, feature cards, benefits, pricing card, lead form |
| 3 | product page (tanpa pricing) | https://edot.id/en/products/share-crm | template yang sama, modul tanpa deskripsi, tanpa harga |
| 4 | contact us | https://edot.id/en/contact-us | form lead lengkap + selector "Solutions" |
| 5 | about us | https://edot.id/en/about-us | overview, visi/misi, timeline milestone |
| 6 | codebase saat ini | `app/page.tsx` | landing 1 halaman "Kurish Tech", 2 tools (Inventory, CRM) |

Belum dibaca (nilai rendah untuk tujuan ini): /articles, /career, /referral, /help.

## Core loop

eDOT: pengunjung melihat solusi per industri → buka halaman produk → isi form "Get Offer" / WhatsApp → sales menghubungi dalam 24 jam.
**Karsa (target):** pengunjung melihat katalog app → buka detail app → **langsung coba demo interaktif** → isi form / WhatsApp untuk implementasi.

### Celah utama yang bisa dimenangkan

eDOT **tidak punya demo, trial, atau tombol "Book a demo" sama sekali**. Satu-satunya konversi adalah form 6–7 field atau WhatsApp. Untuk Karsa, "Try live demo" adalah pembeda paling jelas. Temuan lain dari eDOT yang sebaiknya *tidak* ditiru:
- Menu "Products" di header tidak punya tujuan/dropdown yang jelas, jadi produk hanya bisa ditemukan lewat footer.
- Hero tanpa CTA.
- Konten modul diduplikasi di DOM (varian desktop/mobile), dan beberapa modul tidak punya deskripsi.
- Penulisan mata uang campur ("Rp" dan "IDR"), asterisk harga tanpa footnote.
- Prefill WhatsApp berbahasa Indonesia di halaman berbahasa Inggris.

## Screens

| ID | screen | route / how to reach | purpose | key components | states seen |
| --- | --- | --- | --- | --- | --- |
| S01 | Home | `/` | positioning + pintu ke semua app | header, hero, product slider (3), solutions-by-industry tabs, logo wall, stats, referral band, floating WA, footer | filled, mobile (hero gambar terpisah) |
| S02 | Solutions by industry (section di S01) | scroll di home | kelompokkan app per industri (Consumer Goods, Restaurant) | icon tab row + prev/next, feature card | per-tab |
| S03 | Product catalog | eDOT: tidak ada (hanya list di footer). **Karsa: `/apps`** | daftar semua app, filter kategori | grid card, filter chips, search | empty filter result (harus dibuat) |
| S04 | Product detail | `/products/{slug}` → Karsa `/apps/{slug}` | jual satu app | hero (logo + H1 + intro), "How we help" icon cards → feature panels, benefits list, pricing card (opsional), lead form "Get Offer" | dengan/tanpa pricing |
| S05 | **Live demo** (baru, tidak ada di eDOT) | `/apps/{slug}/demo` | coba app dengan data contoh, tanpa login | app shell (sidebar, topbar), banner "Demo mode – data di-reset", tabel/form dari app | loading, filled, reset, mobile |
| S06 | Contact / Request demo | `/contact` (`?app={slug}` prefill) | lead capture | trust strip, form (nama, email, telp +62, perusahaan, jumlah karyawan, solusi, pertanyaan 500 char), WA link | default, validation error, success (eDOT tidak menampilkan) |
| S07 | About | `/about` | kredibilitas | hero, overview, visi, misi, timeline milestone, contact CTA card | filled |
| S08 | Articles list/detail | `/articles` | SEO/konten | card list | could |
| S09 | Career | `/career`, `/career/jobs` | rekrutmen | job list | could |
| S10 | Legal | `/privacy-policy`, `/terms-and-conditions` | wajib | prose | filled |

## Flows

```
F01 Pengunjung mencoba app (core loop Karsa)
    S01 hero "Explore apps" -> S03 catalog -> S04 detail -> S05 live demo
    happy path clicks: 3 (eDOT: tidak mungkin, demo tidak ada)
    edge: app belum punya demo (tampilkan "Request demo" -> S06), demo di mobile, data demo kotor (tombol reset)

F02 Pengunjung minta penawaran / implementasi
    S04 "Get offer" atau S05 banner "Pakai untuk bisnis saya" -> S06 form (app terprefill) -> success
    happy path clicks: 2 + isi form
    edge: validasi email/telp gagal, submit gagal (fallback WhatsApp), spam

F03 Pengunjung cari solusi per industri
    S01 S02 tab industri -> card app -> S04
    happy path clicks: 2
    edge: app ada di beberapa industri

F04 Kontak cepat
    halaman mana saja -> floating WhatsApp (prefill nama app sesuai halaman)
    happy path clicks: 1
```

## Components

| component | variants | states | used on |
| --- | --- | --- | --- |
| Header / nav | desktop, mobile drawer; Products **mega-menu** (perbaiki eDOT) | default, scrolled, open | all |
| Button | primary, secondary/outline, ghost | default, hover, focus, disabled, loading | all |
| Hero | home (full-bleed), product (logo + image), about | — | S01, S04, S07 |
| Product slider | 3 slide dengan badge logo | auto, manual | S01 |
| Icon tab row | industri / fitur, dengan prev/next | active, inactive | S01, S04 |
| App card | logo, nama, 1 kalimat, kategori, badge "Live demo" | default, hover | S01, S03 |
| Feature panel | image + heading + copy | per-tab | S04 |
| Benefit list | 4 item icon + teks | — | S04 |
| Pricing card | 1 plan, harga coret, fitur list | — | S04 (opsional) |
| Stat card | angka + label + icon | — | S01 |
| Logo wall | marquee 2 baris | — | S01, S06 |
| Lead form | short (produk), long (contact) | default, field error, submitting, success, failure | S04, S06 |
| Timeline | vertikal tahun + teks | — | S07 |
| CTA band / card | full-width bg | — | S01, S07 |
| Floating WhatsApp | prefill per halaman | — | all |
| Demo shell | sidebar + topbar + "demo mode" banner + reset | loading, filled, reset | S05 |
| Footer | kolom kontak, produk, company, sertifikat, sosial, legal | — | all |
| Language switcher | id / en | — | header |

## Inferred data model

Situs marketing; data cukup sebagai konten statis (file TS/JSON) di tahap awal.

```
App         slug, name, tagline, description, category, industries[], logo, hero_image,
            features[{icon, title, body, image}], benefits[{icon, title, body}],
            pricing? {plan, price_idr, strike_price_idr, unit, min_term, items[]},
            demo {type: embedded | external | none, url?}, status (live | coming_soon)
            evidence: S04 esuite & share-crm, footer product list
            confidence: high

Industry    slug, name, intro, app_slugs[]
            evidence: S02 (Consumer Goods, Restaurant)
            confidence: high

Lead        id, name, email, phone (+62), company, employees_range, app_slug/solution,
            message (<=500), source_page, created_at
            evidence: S06 dan form S04
            confidence: high

Stat, Milestone, Testimonial/ClientLogo   konten statis sederhana
            confidence: high

DemoData    per-app seed (mis. Inventory: Item, StockMovement; CRM: Contact, Deal, Activity)
            evidence: tools di app/page.tsx saat ini
            confidence: guess (bergantung app yang dipilih)
```

Relationships: Industry n-n App, App 1-n Lead, App 1-1 DemoData.

## Feature matrix

See `features.csv`. Must: 20, should: 10, could: 7, skip: 4 (termasuk baris demo per app dari tahap architect).

## Out of scope (cannot or should not be cloned)

- Logo, gambar, copy, nama produk eDOT (esuite, ework, edic, dll.), dan logo klien mereka. Buat milik Karsa sendiri.
- Angka "500K Clients / 2,7 million users / 10+ years". Pakai angka Karsa yang benar, atau jangan tampilkan stats.
- Badge ISO 27001 (SGS). Hanya tampilkan jika Karsa memang tersertifikasi.
- Produk partner yang dijual ulang eDOT (Acumatica, Zyllem). Itu kesepakatan partner, bukan fitur.
- Program referral dengan komisi 20%. Ini keputusan bisnis, bukan bagian situs.

## Size

Screens 10 (6 inti), flows 4, entities 4 + data demo. Hard parts:
1. **Demo interaktif per app**: setiap app butuh UI + data contoh. Rekomendasi: demo client-side dengan seed data + localStorage, tombol reset. Tanpa login, tanpa backend.
2. **Model konten** yang membuat penambahan app baru cukup dengan menambah satu entri data.
3. **Lead form** yang sungguh terkirim (email/DB/WhatsApp) + anti-spam.

Size: **M** (situs marketing ~1 minggu; demo pertama untuk Inventory & CRM ~1–2 minggu, app berikutnya bertahap).
