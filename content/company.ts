const whatsapp = process.env.NEXT_PUBLIC_CONTACT_WHATSAPP?.trim() ?? "";

export const company = {
  name: "Karsa Digital Nusantara",
  shortName: "Karsa",
  whatsapp: /^[1-9]\d{7,14}$/.test(whatsapp) ? whatsapp : "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ?? "",
  city: "Indonesia",
  social: {
    instagram: "", // full URL; empty hides the link
    tiktok: "",
    linkedin: "",
  },
};

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
export const siteDescription = "Coba demo aplikasi Karsa Digital Nusantara. Pantau arus uang dengan Ringkasin!, kelola stok dengan Karsa Inventory, dan catat kehadiran dengan Teng! Absen, atau minta aplikasi custom dibuat dari nol.";

export function whatsappLink(text: string) {
  return `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`;
}
