import Link from "next/link";
import { apps } from "@/content/apps";
import { company, whatsappLink } from "@/content/company";
import { Logo } from "./logo";

export function Footer() {
  const social = Object.entries(company.social).filter(([, url]) => url);
  return (
    <footer className="mt-auto bg-ink text-on-ink">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo onDark />
          <p className="max-w-xs text-sm text-on-ink-muted">
            Aplikasi bisnis untuk usaha Indonesia. Coba dulu, putuskan kemudian.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold">Aplikasi</h2>
          <ul className="mt-3 space-y-2 text-sm text-on-ink-muted">
            {apps.map((a) => (
              <li key={a.slug}>
                <Link href={`/apps/${a.slug}`} className="hover:text-on-ink">
                  {a.shortName}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold">Perusahaan</h2>
          <ul className="mt-3 space-y-2 text-sm text-on-ink-muted">
            <li><Link href="/about" className="hover:text-on-ink">Tentang kami</Link></li>
            <li><Link href="/contact" className="hover:text-on-ink">Kontak</Link></li>
            <li><Link href="/privacy" className="hover:text-on-ink">Kebijakan privasi</Link></li>
            <li><Link href="/terms" className="hover:text-on-ink">Syarat & ketentuan</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold">Hubungi</h2>
          <ul className="mt-3 space-y-2 text-sm text-on-ink-muted">
            {company.whatsapp && <li>
              <a href={whatsappLink("Halo Karsa, saya ingin bertanya tentang aplikasi Anda.")} className="hover:text-on-ink" target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </li>}
            {company.email && <li>
              <a href={`mailto:${company.email}`} className="hover:text-on-ink">{company.email}</a>
            </li>}
            {!company.whatsapp && !company.email && (
              <li><Link href="/contact" className="hover:text-on-ink">Form permintaan</Link></li>
            )}
            {social.map(([name, url]) => (
              <li key={name}>
                <a href={url} className="capitalize hover:text-on-ink" target="_blank" rel="noopener noreferrer">{name}</a>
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
