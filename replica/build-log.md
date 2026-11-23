# Build log: Karsa Digital Nusantara

Verification: `npm run build` + `eslint` clean. End-to-end check `replica/e2e-check.js` (playwright-core + Edge) run against `next start`: 27/27 pass. Screenshots in `replica/clone-screens/` at 1440 and 390.

Not a git repo yet, so there are no per-screen commits. Run `git init` when ready.

| ID | date | status | missing | harder than expected |
| --- | --- | --- | --- | --- |
| shell | 2026-11-16 | done | – | Next 16 `.next/dev/types` cache kept a stale `app/page.js` reference after moving the home page into `(site)`; deleting `.next` fixed it |
| S01 home | 2026-11-16 | done | stats and client logos skipped on purpose (no real numbers yet) | – |
| S03 catalog `/apps` | 2026-11-16 | done | – | – |
| S04 app detail `/apps/[slug]` | 2026-11-16 | done | feature screenshots / tab panels; OG image | – |
| S05 demo Inventory | 2026-11-16 | done | – | React 19 + localStorage: demo is loaded client-only (`next/dynamic`, `ssr:false`) to avoid hydration mismatch. Product table was unusable at 390px, so it was replaced with a card list on mobile |
| S05 demo Absensi (Teng!) | 2026-11-16 | done | Jadwal, Lokasi & QR, Shift, Visit, lembur, ekspor are described but not simulated | modeled on the real Teng! app (absensi-karsa-digital): same statuses, punch methods, request types, "check-in days are not overwritten" rule, brand navy/Poppins/4px. Demo bar wrapped to 2 rows at 390px and cut off the bottom nav; fixed with a flex h-dvh layout. E2E: replica/e2e-absensi.js 20/20 |
| S05 demo CRM / POS / WMS | 2026-11-16 | partial | "Demo sedang disiapkan" page with CTA to a guided demo; real demos not built | each is roughly the size of the Inventory demo (1–3 days each) |
| S06 contact `/contact` | 2026-11-16 | done | data layer is fake (`lib/leads.ts` logs only) | React 19 resets uncontrolled forms after an action, so the action echoes values back to keep input after validation errors |
| S07 about | 2026-11-16 | partial | real company story, team, milestones | – |
| S10 privacy / terms | 2026-11-16 | partial | draft text, needs legal review | – |
| 404 | 2026-11-16 | done | – | – |

## Placeholders to replace before launch

- `content/company.ts`: WhatsApp number, email, social links
- `NEXT_PUBLIC_SITE_URL` (sitemap/robots)
- Inventory pricing is an example
- Logo is a temporary "K" wordmark
