import { ArrowRight, PencilRuler } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/** Last card of the app grid: the way on for visitors whose need no app covers. */
export function CustomCard() {
  return (
    <Card variant="muted" className="flex h-full flex-col items-start p-6 sm:p-8">
      <span className="flex size-11 items-center justify-center rounded-md bg-accent-soft text-accent">
        <PencilRuler className="size-5" aria-hidden />
      </span>
      <h3 className="mt-5 text-lg font-bold">Tidak ada yang pas?</h3>
      <p className="mb-6 mt-2 text-sm text-fg-muted">Kami buatkan web app dari nol sesuai cara kerja Anda. Ceritakan kebutuhannya dalam tiga langkah singkat.</p>
      <ButtonLink href="/custom" variant="secondary" className="mt-auto">
        Buat aplikasi custom <ArrowRight className="size-4" aria-hidden />
      </ButtonLink>
    </Card>
  );
}
