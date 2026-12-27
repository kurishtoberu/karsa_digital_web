import Link from "next/link";
import { apps } from "@/content/apps";
import { company, whatsappLink } from "@/content/company";
import { Logo } from "./logo";

// 44px rows on phones; the plain compact list from sm up.
const footerLink = "inline-flex min-h-11 items-center hover:text-on-ink sm:min-h-0";

export function Footer() {
  const social = Object.entries(company.social).filter(([, url]) => url);
  // pb-20 on phones: room for the fixed demo/WhatsApp bar (whatsapp-fab.tsx).
  return (
    <footer className="mt-auto bg-ink pb-20 text-on-ink sm:pb-0">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo onDark />
          <p className="max-w-xs text-sm text-on-ink-muted">
            Aplikasi bisnis untuk usaha Indonesia. Coba dulu, putuskan kemudian.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold">Aplikasi</h2>
          <ul className="mt-1 text-sm text-on-ink-muted sm:mt-3 sm:space-y-2">
            {apps.map((a) => (
              <li key={a.slug}>
                <Link href={`/apps/${a.slug}`} className={footerLink}>
                  {a.shortName}
                </Link>
              </li>
            ))}
            <li><Link href="/custom" className={footerLink}>Custom Apps</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold">Perusahaan</h2>
          <ul className="mt-1 text-sm text-on-ink-muted sm:mt-3 sm:space-y-2">
            <li><Link href="/about" className={footerLink}>Tentang kami</Link></li>
            <li><Link href="/contact" className={footerLink}>Kontak</Link></li>
            <li><Link href="/privacy" className={footerLink}>Kebijakan privasi</Link></li>
            <li><Link href="/terms" className={footerLink}>Syarat & ketentuan</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold">Hubungi</h2>
          <ul className="mt-1 text-sm text-on-ink-muted sm:mt-3 sm:space-y-2">
            {company.whatsapp && <li>
              <a href={whatsappLink("Halo Karsa, saya ingin bertanya tentang aplikasi Anda.")} className={footerLink} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </li>}
            {company.email && <li>
              <a href={`mailto:${company.email}`} className={footerLink}>{company.email}</a>
            </li>}
            {!company.whatsapp && !company.email && (
              <li><Link href="/contact" className={footerLink}>Form permintaan</Link></li>
            )}
            {social.map(([name, url]) => (
              <li key={name}>
                <a href={url} className={`${footerLink} capitalize`} target="_blank" rel="noopener noreferrer">{name}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-2">
        <p className="mx-auto max-w-[1200px] px-4 py-5 text-xs text-on-ink-muted sm:px-6">
          © {new Date().getFullYear()} {company.name}. Semua hak dilindungi.
        </p>
      </div>
    </footer>
  );
}
