import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { WhatsAppCta } from "@/components/site/whatsapp-cta";

export const metadata: Metadata = {
  title: "Kontak",
  description: "Minta demo terpandu atau penawaran aplikasi Karsa. Kami balas dalam 1 hari kerja.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.5fr]">
      <div>
        <h1 className="text-xl font-bold sm:text-2xl sm:font-extrabold">
          Mari bicara soal bisnis Anda
        </h1>
        <p className="mt-3 text-fg-muted">
          Ceritakan kebutuhan Anda. Kami bantu pilih aplikasi yang pas, tunjukkan demo terpandu, dan kirim penawaran.
        </p>
        <Image src="/illustrations/customer-support.webp" alt="" width={960} height={517} className="mt-10 w-full max-w-md" />
      </div>
      <Card className="p-6 sm:p-8">
        <h2 className="text-lg font-bold">Minta demo atau penawaran</h2>
        <p className="mt-1 text-sm text-fg-muted">Ceritakan aplikasi yang Anda minati dan jumlah pengguna.</p>
        <div className="mt-6">
          <WhatsAppCta text="Halo Karsa, saya ingin minta demo terpandu atau penawaran aplikasi." />
        </div>
        <div className="mt-8 border-t border-border pt-8">
          <h2 className="text-lg font-bold">Butuh aplikasi custom?</h2>
          <p className="mt-1 text-sm text-fg-muted">Jawab tiga langkah singkat. Kami buatkan web app dari nol sesuai kebutuhan Anda.</p>
          <ButtonLink href="/custom" variant="secondary" size="lg" className="mt-6 w-full">
            Buat aplikasi custom <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
