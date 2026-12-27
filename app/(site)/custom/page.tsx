import type { Metadata } from "next";
import Image from "next/image";
import { FileText, MessagesSquare, Rocket } from "lucide-react";
import { AppCard } from "@/components/site/app-card";
import { CustomForm } from "@/components/site/custom-form";
import { StepsLine } from "@/components/site/steps-line";
import { apps } from "@/content/apps";

export const metadata: Metadata = {
  title: "Custom Apps",
  description: "Punya ide web app? Karsa Digital Nusantara membuatkannya dari nol sesuai kebutuhan Anda. Ceritakan lewat form singkat.",
};

const steps = [
  { icon: MessagesSquare, title: "Konsultasi", body: "Kami pelajari cerita Anda, lalu bertanya sampai kebutuhannya jelas.", image: "/illustrations/consultation.webp", height: 643 },
  { icon: FileText, title: "Penawaran", body: "Anda menerima ruang lingkup, waktu pengerjaan, dan harga secara tertulis.", image: "/illustrations/analytics-team.webp", height: 523 },
  { icon: Rocket, title: "Pembuatan", body: "Kami bangun aplikasinya, siapkan data awal, dan latih tim Anda.", image: "/illustrations/onboarding.webp", height: 572 },
];

export default function CustomPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-on-ink">
        <div className="pointer-events-none absolute -right-40 -top-40 size-[36rem] rounded-full bg-accent/30 blur-3xl" aria-hidden />
        <div className="relative mx-auto grid max-w-[1200px] items-start gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <div className="lg:pt-8">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent-on-ink">Custom Apps</p>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-display">
              Punya ide aplikasi? Kami buatkan <span className="text-highlight">dari nol</span>.
            </h1>
            <p className="mt-5 max-w-xl text-base text-on-ink-muted sm:text-lg">
              Web app apa pun, untuk usaha apa pun. Ceritakan kebutuhannya, kami bantu merumuskan sisanya.
            </p>
          </div>
          {/* White card on the ink band: back to the focus ring for light surfaces. */}
          <div className="rounded-xl bg-bg p-6 text-fg shadow-pop [--k-focus:var(--k-accent)] sm:p-8">
            <CustomForm />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent">Alur kerja</p>
        <h2 className="mt-3 text-xl font-bold sm:text-2xl sm:font-extrabold">Dari ide sampai dipakai tim Anda</h2>
        <StepsLine count={steps.length} />
        <ol className="mt-10 grid gap-6 md:mt-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-lg border border-border p-6">
              <Image src={s.image} alt="" width={960} height={s.height} className="mb-5 aspect-[16/10] w-full rounded-md bg-accent-soft/40 object-contain p-2" />
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-md bg-accent-soft text-accent">
                  <s.icon className="size-5" aria-hidden />
                </span>
                <span className="text-sm font-bold text-fg-muted">Langkah {i + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="mt-2 text-sm text-fg-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-border bg-surface">
        <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
          <h2 className="text-xl font-bold sm:text-2xl sm:font-extrabold">Lihat aplikasi yang sudah kami buat</h2>
          <p className="mt-3 text-fg-muted">Buka demonya untuk menilai sendiri cara kami bekerja.</p>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {apps.map((a) => (
              <li key={a.slug}>
                <AppCard app={a} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
