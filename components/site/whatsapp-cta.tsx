import { Mail, MessageCircle } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { company, whatsappLink } from "@/content/company";

/** Replaces the old lead form: the site is static, so requests go straight to WhatsApp (or email). */
export function WhatsAppCta({ text }: { text: string }) {
  return (
    <div className="space-y-3">
      {company.whatsapp && (
        <a href={whatsappLink(text)} target="_blank" rel="noopener noreferrer" className={buttonClasses("primary", "lg", "w-full")}>
          <MessageCircle className="size-5" aria-hidden /> Chat via WhatsApp
        </a>
      )}
      {company.email && (
        <a href={`mailto:${company.email}`} className={buttonClasses("secondary", "lg", "w-full")}>
          <Mail className="size-5" aria-hidden /> Kirim email
        </a>
      )}
      <p className="text-sm text-fg-muted">Kami balas dalam 1 hari kerja. Pesan pembuka sudah kami siapkan, tinggal kirim.</p>
    </div>
  );
}
