import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/site/prose-page";
import { company } from "@/content/company";

export const metadata: Metadata = { title: "Kebijakan privasi" };

export default function PrivacyPage() {
  return (
    <ProsePage title="Kebijakan privasi" updated="27 Desember 2026">
      <p>
        Halaman ini menjelaskan data apa yang dikumpulkan {company.name} melalui situs ini dan bagaimana data tersebut
        digunakan, sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.
      </p>
      <h2>Data yang kami kumpulkan</h2>
      <ul>
        <li>Data yang Anda kirim lewat WhatsApp atau email: nama, nomor WhatsApp atau email, dan isi pesan.</li>
        <li>Jawaban di form Custom Apps. Situs ini tidak menyimpannya; kami menerimanya hanya jika Anda mengirim pesannya lewat WhatsApp.</li>
        <li>Aplikasi yang Anda minati, jika Anda menyebutkannya.</li>
      </ul>
      <h2>Data demo</h2>
      <p>
        Data di demo aplikasi hanya tersimpan di browser Anda (localStorage) dan tidak dikirim ke server kami. Anda
        bisa menghapusnya kapan saja dengan tombol &ldquo;Reset demo&rdquo;.
      </p>
      <h2>Penggunaan data</h2>
      <p>Data tersebut hanya dipakai untuk menghubungi Anda terkait permintaan yang Anda kirim. Kami tidak menjual data Anda.</p>
      <h2>Hak Anda</h2>
      <p>
        Anda dapat meminta salinan, perbaikan, atau penghapusan data melalui {company.email || <Link href="/contact" className="font-semibold text-accent underline">halaman Kontak</Link>}.
      </p>
    </ProsePage>
  );
}
