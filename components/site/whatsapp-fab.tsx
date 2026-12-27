"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { buttonClasses, ButtonLink } from "@/components/ui/button";
import { getApp } from "@/content/apps";
import { company, whatsappLink } from "@/content/company";

/**
 * Phones: a bar fixed to the bottom with the two things visitors come for, trying a demo and asking on WhatsApp,
 * so neither needs a scroll back up. From `sm` up: the round WhatsApp button only.
 * The footer pads its bottom on phones by the bar's height (footer.tsx), so the bar never hides its last line.
 */
export function WhatsAppFab() {
  const pathname = usePathname();
  const slug = pathname.match(/^\/apps\/([^/]+)/)?.[1];
  const app = slug ? getApp(slug) : undefined;
  const text = app
    ? `Halo Karsa, saya tertarik dengan ${app.name}. Boleh minta info lebih lanjut?`
    : "Halo Karsa, saya ingin bertanya tentang aplikasi Anda.";
  const demoHref = app?.demo.status === "live" ? `/apps/${app.slug}/demo` : "/apps/";

  // The form on /custom ends in WhatsApp itself; a second way there would only skip its questions.
  if (pathname.startsWith("/custom")) return null;

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-border bg-bg/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden">
        <ButtonLink href={demoHref} className={company.whatsapp ? "shrink-0" : "flex-1"}>
          Coba demo
        </ButtonLink>
        {company.whatsapp && (
          <a href={whatsappLink(text)} target="_blank" rel="noopener noreferrer" className={buttonClasses("secondary", "md", "flex-1")}>
            <MessageCircle className="size-4 text-success" aria-hidden />
            {/* Under 360px the full label no longer fits beside "Coba demo". */}
            <span>
              <span className="max-[359px]:hidden">Tanya via </span>WhatsApp
            </span>
          </a>
        )}
      </div>

      {company.whatsapp && (
        <a
          href={whatsappLink(text)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat via WhatsApp"
          className="fixed bottom-5 right-5 z-30 hidden size-14 items-center justify-center rounded-full bg-success text-white shadow-pop transition-transform hover:scale-105 sm:inline-flex"
        >
          <MessageCircle className="size-6" aria-hidden />
        </a>
      )}
    </>
  );
}
