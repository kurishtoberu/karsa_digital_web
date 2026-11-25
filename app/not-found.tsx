import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-start justify-center gap-4 px-4">
      <Image src="/illustrations/not-found.webp" alt="" width={960} height={659} className="w-72 sm:w-96" loading="eager" />
      <p className="text-sm font-bold text-accent">404</p>
      <h1 className="text-xl font-bold">Halaman tidak ditemukan</h1>
      <p className="text-fg-muted">Alamatnya mungkin salah ketik, atau halamannya sudah dipindah.</p>
      <div className="flex gap-3">
        <ButtonLink href="/">Ke beranda</ButtonLink>
        <ButtonLink href="/apps" variant="secondary">
          Lihat aplikasi
        </ButtonLink>
      </div>
      <Link href="/contact" className="text-sm text-fg-muted underline">
        Atau hubungi kami
      </Link>
    </main>
  );
}
