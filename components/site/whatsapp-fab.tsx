"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { getApp } from "@/content/apps";
import { company, whatsappLink } from "@/content/company";

export function WhatsAppFab() {
  const pathname = usePathname();
  if (!company.whatsapp) return null;
  const slug = pathname.match(/^\/apps\/([^/]+)/)?.[1];
  const app = slug ? getApp(slug) : undefined;
  const text = app
    ? `Halo Karsa, saya tertarik dengan ${app.name}. Boleh minta info lebih lanjut?`
    : "Halo Karsa, saya ingin bertanya tentang aplikasi Anda.";

  return (
    <a
      href={whatsappLink(text)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat via WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex size-14 items-center justify-center rounded-full bg-success text-white shadow-pop transition-transform hover:scale-105"
    >
      <MessageCircle className="size-6" aria-hidden />
    </a>
  );
}
