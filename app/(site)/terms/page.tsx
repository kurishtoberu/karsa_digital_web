import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/site/prose-page";
import { company } from "@/content/company";

export const metadata: Metadata = { title: "Syarat & ketentuan" };

export default function TermsPage() {
  return (
    <ProsePage title="Syarat & ketentuan" updated="16 November 2026">
      <p>Dengan menggunakan situs {company.name}, Anda menyetujui ketentuan berikut.</p>
      <h2>Demo aplikasi</h2>
      <p>
        Demo disediakan untuk tujuan evaluasi dan berisi data fiktif. Jangan memasukkan data pribadi atau data bisnis
        sungguhan ke dalam demo.
      </p>
      <h2>Harga</h2>
      <p>Harga yang tercantum adalah contoh dan dapat berubah. Penawaran resmi dikirim tertulis oleh tim kami.</p>
      <h2>Kontak</h2>
      <p>Pertanyaan tentang ketentuan ini dapat dikirim melalui {company.email || <Link href="/contact" className="font-semibold text-accent underline">halaman Kontak</Link>}.</p>
    </ProsePage>
  );
}
