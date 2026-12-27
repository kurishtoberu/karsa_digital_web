/** Kinds of web app a visitor can ask for: the form's first question and the examples on /custom. */
export const projectTypes = [
  { id: "internal", label: "Sistem internal", example: "Persetujuan, jadwal kerja, atau pencatatan aset" },
  { id: "booking", label: "Toko atau booking online", example: "Katalog, pemesanan, atau reservasi" },
  { id: "portal", label: "Portal pelanggan", example: "Status pesanan, tagihan, atau dokumen" },
  { id: "dashboard", label: "Dashboard & laporan", example: "Data dari beberapa sumber dalam satu layar" },
  { id: "other", label: "Lainnya atau belum yakin", example: "Ceritakan saja, kami bantu rumuskan" },
] as const;

export const timelines = ["Secepatnya", "1–3 bulan", "Lebih dari 3 bulan", "Belum pasti"];
export const budgets = ["Di bawah Rp 10 juta", "Rp 10–25 juta", "Rp 25–50 juta", "Di atas Rp 50 juta", "Belum tahu"];

export type CustomBrief = { type: string; need: string; name: string; timeline: string; budget: string };

/** The WhatsApp message for a filled-in form. Optional answers left empty are dropped. */
export function customBriefMessage(b: CustomBrief) {
  const lines = [
    ["Nama", b.name],
    ["Jenis aplikasi", projectTypes.find((t) => t.id === b.type)?.label ?? ""],
    ["Kebutuhan", b.need],
    ["Target waktu", b.timeline],
    ["Kisaran budget", b.budget],
  ]
    .filter(([, value]) => value.trim())
    .map(([label, value]) => `${label}: ${value.trim()}`);
  return ["Halo Karsa, saya ingin membuat aplikasi custom.", "", ...lines].join("\n");
}
