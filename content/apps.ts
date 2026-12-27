import type { AppSlug } from "@/components/ui/app-icon";

export type Industry = "retail" | "fnb" | "distribusi" | "manufaktur" | "jasa";
export type Category = "operasional" | "penjualan" | "sdm";

export type PricePlan = {
  plan: string;
  /** null = price on request */
  priceIdr: number | null;
  /** Standard price shown struck through next to priceIdr. */
  compareAtIdr?: number;
  /** Starting price: shown as "Mulai …", final price comes from a quote. */
  priceFrom?: boolean;
  unit?: "bulan" | "tahun" | "karyawan / bulan";
  summary?: string;
  items: string[];
  featured?: boolean;
};

/** `mobile`: the same screen captured on a phone, shown in its place under `sm`, where a shrunk desktop shot is unreadable. */
export type Shot = { src: string; alt: string; w: number; h: number; kind: "desktop" | "phone"; caption?: string; mobile?: Shot };

/** Real screenshots of our own demos (replica/capture-product-shots.js). Apps without media get an abstract preview. */
type Illustration = Pick<Shot, "src" | "w" | "h">;
export type AppMedia = { hero: Shot; heroPhone?: Shot; gallery: Shot[]; illustration?: Illustration; character?: Illustration };

const desk = (file: string, alt: string, caption?: string, mobileFile?: string): Shot => ({
  src: `/screens/${file}`,
  alt,
  w: 1600,
  h: 1000,
  kind: "desktop",
  caption,
  mobile: mobileFile ? phone(mobileFile, alt) : undefined,
});
const phone = (file: string, alt: string, caption?: string): Shot => ({ src: `/screens/${file}`, alt, w: 488, h: 1001, kind: "phone", caption });

export type AppContent = {
  slug: AppSlug;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  category: Category;
  industries: Industry[];
  features: { title: string; body: string }[];
  benefits: { title: string; body: string }[];
  /** Optional brand shown above the name, e.g. a product line. */
  brand?: string;
  media?: AppMedia;
  pricing?: PricePlan[];
  pricingNote?: string;
  demo: { status: "live" | "soon"; highlights: string[] };
  productUrl?: string;
  /** Self-serve signup and payment page; plan buttons link here with ?paket=<plan> instead of the WhatsApp quote form. */
  signupUrl?: string;
  related: AppSlug[];
};

export const categoryLabel: Record<Category, string> = {
  operasional: "Operasional",
  penjualan: "Penjualan",
  sdm: "SDM",
};

export const industryLabel: Record<Industry, string> = {
  retail: "Retail & Toko",
  fnb: "F&B",
  distribusi: "Distribusi",
  manufaktur: "Manufaktur",
  jasa: "Jasa",
};

const ringkasinUrl = process.env.NEXT_PUBLIC_RINGKASIN_URL?.trim();

const catalog: AppContent[] = [
  {
    slug: "ringkasin",
    name: "Ringkasin!",
    shortName: "Ringkasin!",
    tagline: "Pantau arus uang, anggaran, dan hasil usaha.",
    description:
      "Staf mencatat uang masuk, uang keluar, dan hasil kerja. Pemilik melihat sisa kas, capaian target, dan pos anggaran yang perlu dicek dari satu dashboard.",
    category: "operasional",
    industries: ["jasa", "fnb", "distribusi", "retail"],
    features: [
      { title: "Ringkasan arus uang", body: "Lihat uang masuk, uang keluar, sisa kas, dan tren sesuai periode yang dipilih." },
      { title: "Anggaran & capaian", body: "Bandingkan anggaran terpakai dan capaian setiap pos dengan target persen, jumlah, atau rupiah." },
      { title: "Pencatatan oleh staf", body: "Catat transaksi dan hasil kerja per usaha, kategori, dan pos anggaran." },
      { title: "Hak akses & riwayat perubahan", body: "Atur akses tiap peran dan telusuri waktu, pelaku, serta alasan koreksi laporan." },
    ],
    benefits: [
      { title: "Pantau usaha sebelum laporan bulanan", body: "Lihat angka utama begitu staf mencatat transaksi dan hasil." },
      { title: "Tahu pos yang perlu diperiksa", body: "Tinjau penggunaan anggaran dan capaian untuk menentukan tindak lanjut." },
      { title: "Bagikan angka sebelum rapat", body: "Kirim ringkasan utama ke grup WhatsApp dari dashboard." },
    ],
    demo: {
      status: "live",
      highlights: ["Pantau arus uang dan sisa kas", "Lihat anggaran dan target pesanan", "Catat transaksi atau hasil kerja", "Lihat riwayat laporan"],
    },
    media: {
      hero: desk("ringkasin-summary.jpg", "Ringkasan Ringkasin!: sisa kas, uang masuk, uang keluar, pesanan selesai, serta anggaran dan capaian"),
      heroPhone: phone("ringkasin-phone.jpg", "Ringkasan Ringkasin! di ponsel: sisa kas, uang masuk, uang keluar, dan pesanan selesai"),
      gallery: [
        desk("ringkasin-summary.jpg", "Ringkasan Ringkasin!", "Ringkasan: sisa kas, arus uang, dan anggaran yang perlu dicek", "ringkasin-phone.jpg"),
        desk("ringkasin-data.jpg", "Form catat laporan dan riwayat laporan", "Data: staf mencatat uang masuk, uang keluar, dan hasil kerja", "ringkasin-data-phone.jpg"),
      ],
      illustration: { src: "/illustrations/finance-analysis.webp", w: 960, h: 596 },
      character: { src: "/illustrations/analytics-team.webp", w: 960, h: 523 },
    },
    productUrl: ringkasinUrl?.startsWith("https://") ? ringkasinUrl : undefined,
    related: ["inventory", "absensi"],
  },
  {
    slug: "inventory",
    name: "Karsa Inventory",
    shortName: "Inventory",
    tagline: "Stok selalu akurat, tanpa spreadsheet.",
    description:
      "Catat barang masuk dan keluar, pantau stok minimum, dan lihat nilai persediaan secara real time. Cocok untuk toko, distributor, dan gudang kecil-menengah.",
    category: "operasional",
    industries: ["retail", "distribusi", "manufaktur", "fnb"],
    features: [
      { title: "Katalog produk & SKU", body: "Kelola produk, kategori, satuan, harga beli, dan harga jual di satu tempat." },
      { title: "Stok masuk & keluar", body: "Setiap perubahan stok tercatat dengan waktu, jumlah, dan keterangan, sehingga mudah ditelusuri." },
      { title: "Peringatan stok minimum", body: "Produk yang mendekati habis langsung ditandai, jadi pembelian ulang tidak terlambat." },
      { title: "Data supplier", body: "Simpan kontak supplier dan hubungkan ke produk yang mereka pasok." },
      { title: "Laporan & ekspor", body: "Nilai persediaan, pergerakan mingguan, dan ekspor CSV untuk akuntansi." },
    ],
    benefits: [
      { title: "Hemat waktu stock opname", body: "Selisih stok terlihat lebih awal, tidak menunggu akhir bulan." },
      { title: "Modal tidak mengendap", body: "Tahu barang mana yang lambat laku sebelum menambah pembelian." },
      { title: "Bisa dipakai tim", body: "Kasir, admin gudang, dan pemilik melihat angka yang sama." },
    ],
    pricing: [
      {
        plan: "Paket Usaha",
        priceIdr: 149000,
        unit: "bulan",
        items: ["Hingga 2.000 SKU", "3 pengguna", "Laporan & ekspor CSV", "Bantuan via WhatsApp"],
        featured: true,
      },
    ],
    pricingNote: "Harga contoh, dapat disesuaikan dengan kebutuhan.",
    demo: {
      status: "live",
      highlights: ["Tambah & ubah produk", "Catat stok masuk/keluar", "Peringatan stok minimum", "Ekspor CSV"],
    },
    media: {
      hero: desk("inventory-dashboard.jpg", "Dashboard Karsa Inventory: nilai persediaan, grafik pergerakan 7 hari, dan stok yang perlu dibeli ulang"),
      heroPhone: phone("inventory-phone.jpg", "Dashboard Karsa Inventory di ponsel: jumlah produk, nilai persediaan, dan produk yang perlu dibeli ulang"),
      gallery: [
        desk("inventory-dashboard.jpg", "Dashboard Karsa Inventory", "Dashboard: nilai persediaan dan stok yang perlu dibeli ulang", "inventory-phone.jpg"),
        desk("inventory-products.jpg", "Daftar produk dengan stok, batas minimum, dan status", "Produk: stok, minimum, dan aksi masuk/keluar per baris", "inventory-products-phone.jpg"),
        desk("inventory-movements.jpg", "Riwayat pergerakan stok masuk, keluar, dan penyesuaian", "Pergerakan stok: setiap perubahan tercatat", "inventory-movements-phone.jpg"),
      ],
      illustration: { src: "/illustrations/inventory-warehouse.webp", w: 960, h: 548 },
    },
    related: ["wms", "pos"],
  },
  {
    slug: "crm",
    name: "Karsa CRM",
    shortName: "CRM",
    tagline: "Semua pelanggan dan peluang dalam satu pipeline.",
    description:
      "Kelola kontak, lacak peluang penjualan dari prospek sampai closing, dan catat setiap interaksi tim sales.",
    category: "penjualan",
    industries: ["distribusi", "jasa", "manufaktur", "retail"],
    features: [
      { title: "Database kontak & perusahaan", body: "Riwayat lengkap tiap pelanggan: kontak, transaksi, dan catatan." },
      { title: "Pipeline visual", body: "Geser peluang antar tahap dan lihat nilai penjualan di setiap tahap." },
      { title: "Catatan aktivitas", body: "Telepon, kunjungan, dan follow-up tercatat, jadi tidak ada prospek yang terlupa." },
      { title: "Target & laporan tim", body: "Bandingkan pencapaian tiap sales dengan target bulanan." },
    ],
    benefits: [
      { title: "Follow-up tepat waktu", body: "Pengingat aktivitas membuat prospek tidak dingin." },
      { title: "Data tidak hilang", body: "Saat sales berganti, riwayat pelanggan tetap ada." },
      { title: "Prediksi penjualan", body: "Nilai pipeline memberi gambaran omzet bulan depan." },
    ],
    demo: { status: "soon", highlights: ["Pipeline kanban", "Kontak & perusahaan", "Log aktivitas"] },
    related: ["pos", "inventory"],
  },
  {
    slug: "pos",
    name: "Karsa POS",
    shortName: "POS",
    tagline: "Kasir cepat untuk toko dan restoran.",
    description:
      "Transaksi tunai, QRIS, dan debit dalam beberapa ketukan. Stok berkurang otomatis dan laporan shift siap saat tutup toko.",
    category: "penjualan",
    industries: ["retail", "fnb"],
    features: [
      { title: "Kasir sentuh", body: "Cari produk, atur jumlah, beri diskon, dan bayar dari tablet atau ponsel." },
      { title: "Banyak metode bayar", body: "Tunai dengan hitung kembalian, QRIS, dan kartu debit." },
      { title: "Struk digital & cetak", body: "Cetak ke printer thermal atau kirim struk lewat WhatsApp." },
      { title: "Shift kasir", body: "Buka dan tutup shift dengan rekap kas, jadi selisih langsung terlihat." },
    ],
    benefits: [
      { title: "Antrian lebih pendek", body: "Transaksi selesai dalam hitungan detik." },
      { title: "Stok ikut terupdate", body: "Terhubung dengan Karsa Inventory tanpa input ulang." },
      { title: "Laporan harian otomatis", body: "Omzet, produk terlaris, dan metode bayar per hari." },
    ],
    demo: { status: "soon", highlights: ["Keranjang & diskon", "Bayar tunai/QRIS", "Tutup shift"] },
    related: ["inventory", "crm"],
  },
  {
    slug: "wms",
    name: "Karsa Warehouse",
    shortName: "Warehouse System",
    tagline: "Gudang rapi dari penerimaan sampai pengiriman.",
    description:
      "Atur lokasi rak dan bin, terima barang dari supplier, ambil barang untuk pesanan, dan lakukan stock opname per lokasi.",
    category: "operasional",
    industries: ["distribusi", "manufaktur", "retail"],
    features: [
      { title: "Lokasi rak & bin", body: "Setiap barang punya alamat yang jelas di gudang." },
      { title: "Penerimaan barang", body: "Cocokkan barang datang dengan pesanan pembelian, lalu simpan ke lokasi." },
      { title: "Picking & packing", body: "Daftar ambil barang diurutkan per lokasi agar langkah lebih sedikit." },
      { title: "Stock opname per lokasi", body: "Hitung ulang satu rak tanpa menghentikan seluruh gudang." },
    ],
    benefits: [
      { title: "Barang cepat ditemukan", body: "Picker baru langsung tahu ke rak mana harus pergi." },
      { title: "Salah kirim berkurang", body: "Setiap item dicek saat diambil dan dikemas." },
      { title: "Kapasitas terpantau", body: "Lihat rak mana yang penuh dan mana yang kosong." },
    ],
    demo: { status: "soon", highlights: ["Peta rak", "Terima & simpan barang", "Picking pesanan"] },
    related: ["inventory", "pos"],
  },
  {
    slug: "absensi",
    brand: "Teng!",
    name: "Teng! Absen",
    shortName: "Absensi",
    tagline: "Absen selfie + GPS dari ponsel, rekap siap payroll.",
    description:
      "Karyawan absen masuk dan pulang dengan selfie yang dicocokkan ke wajah terdaftar, atau scan QR kantor, keduanya dengan verifikasi GPS. Izin, sakit, cuti, visit, dan koreksi diajukan dari ponsel lalu disetujui Admin.",
    category: "sdm",
    industries: ["retail", "fnb", "distribusi", "manufaktur", "jasa"],
    features: [
      { title: "Selfie + GPS", body: "Foto masuk dan pulang dicocokkan dengan tiga foto acuan wajah karyawan, dan lokasi dicek terhadap radius kantor." },
      { title: "QR kantor + GPS", body: "Alternatif tanpa selfie: karyawan scan QR dinamis di kantor. Bisa diaktifkan atau dimatikan per perusahaan." },
      { title: "Shift, jadwal & multi-lokasi", body: "Atur shift, toleransi telat, dan lokasi kerja dengan radius. Karyawan hanya bisa absen sesuai jadwalnya." },
      { title: "Izin, sakit & cuti", body: "Diajukan dari ponsel. Izin sakit wajib melampirkan surat dokter, diambil dari kamera atau file." },
      { title: "Visit dengan foto lokasi", body: "Karyawan lapangan mencatat titik kunjungan dengan foto, lalu Admin menyetujuinya menjadi rekap Visit." },
      { title: "Koreksi, lembur & persetujuan", body: "Lupa absen pulang? Ajukan koreksi. Admin dan atasan menyetujui dari inbox Persetujuan." },
      { title: "Tutup buku & ekspor payroll", body: "Kunci periode agar data tidak berubah, lalu ekspor rekap kehadiran dan payroll ke Excel." },
      { title: "Privasi sesuai UU PDP", body: "Persetujuan data wajah, retensi foto otomatis 90 hari, dan permintaan data pribadi langsung dari aplikasi." },
    ],
    benefits: [
      { title: "Tanpa mesin fingerprint", body: "Cukup ponsel karyawan. Cocok untuk kantor, outlet, dan tim lapangan." },
      { title: "Titip absen tidak lagi bisa", body: "Wajah dan lokasi diverifikasi di setiap absen." },
      { title: "Rekap langsung siap", body: "Hadir, telat, alpa, izin, sakit, dan visit terhitung otomatis untuk payroll." },
    ],
    pricing: [
      {
        plan: "Basic",
        priceIdr: 5000,
        unit: "karyawan / bulan",
        summary: "Untuk tim kecil hingga 10 karyawan. Bayar online untuk 1, 3, 6, atau 12 bulan.",
        items: [
          "Hingga 10 karyawan",
          "Dibayar di muka lewat Midtrans",
          "Selfie + GPS dan QR kantor",
          "Izin, sakit & cuti",
          "Koreksi absensi & lembur",
          "Ekspor rekap kehadiran",
        ],
      },
      {
        plan: "Pro",
        priceIdr: 10000,
        unit: "karyawan / bulan",
        summary: "Untuk perusahaan besar, tanpa batas karyawan. Bayar online untuk 1, 3, 6, atau 12 bulan.",
        items: [
          "Tanpa batas karyawan",
          "Semua fitur Basic",
          "Visit multi-titik dengan foto & peta rute",
          "Reimbursement perjalanan & rekap payroll",
          "Persetujuan berjenjang oleh atasan divisi",
        ],
        featured: true,
      },
    ],
    demo: {
      status: "live",
      highlights: [
        "Absen masuk/pulang sebagai karyawan (kamera & GPS disimulasikan)",
        "Ajukan izin, sakit, atau cuti",
        "Pindah ke Admin: pantau Hari ini & setujui pengajuan",
        "Riwayat kalender & ajukan koreksi",
      ],
    },
    media: {
      hero: desk("teng-admin-today.jpg", "Dashboard Admin Teng!: kehadiran hari ini per karyawan dengan jam masuk, metode, lokasi, dan status"),
      heroPhone: phone("teng-employee-home.jpg", "Beranda karyawan Teng! di ponsel dengan tombol absen dan status hari ini"),
      gallery: [
        phone("teng-employee-home.jpg", "Beranda karyawan Teng!", "Karyawan: absen selfie atau QR dari ponsel"),
        phone("teng-employee-history.jpg", "Kalender riwayat kehadiran karyawan", "Riwayat kalender & koreksi absen"),
        phone("teng-employee-requests.jpg", "Daftar pengajuan izin, sakit, dan koreksi", "Pengajuan izin, sakit, cuti"),
        desk("teng-admin-today.jpg", "Dashboard Admin: kehadiran hari ini", "Admin: kehadiran hari ini, real time", "teng-admin-today-phone.jpg"),
        desk("teng-admin-approvals.jpg", "Inbox persetujuan Admin", "Admin: setujui atau tolak pengajuan", "teng-admin-approvals-phone.jpg"),
      ],
    },
    productUrl: "https://tengabsen.com",
    signupUrl: "https://tengabsen.com/daftar",
    related: ["crm", "pos"],
  },
];

const hiddenApps: AppSlug[] = ["inventory", "crm", "pos", "wms"];
export const apps = catalog.filter((app) => !hiddenApps.includes(app.slug));

export function getApp(slug: string) {
  return apps.find((a) => a.slug === slug);
}

export function formatIdr(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}
