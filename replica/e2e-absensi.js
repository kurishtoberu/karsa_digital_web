// E2E check for the Teng! (Absensi) demo. Run with playwright-core + Edge against `next start -p 3123`:
//   node replica/e2e-absensi.js <screenshot-dir>
const { chromium } = require("playwright-core");
const path = require("path");

const BASE = "http://localhost:3123";
const OUT = process.argv[2];
const results = [];
const ok = (name, cond, extra = "") => results.push(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);

(async () => {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  const errors = [];
  const watch = (p) => {
    p.on("console", (m) => m.type() === "error" && errors.push(`${p.url()} :: ${m.text()}`));
    p.on("pageerror", (e) => errors.push(`${p.url()} :: ${e.message}`));
  };

  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  watch(page);

  // Product page
  await page.goto(BASE + "/apps/absensi", { waitUntil: "networkidle" });
  ok("product page shows Teng! name", await page.getByRole("heading", { level: 1, name: "Teng! Absensi" }).isVisible());
  ok("product page shows Basic plan", await page.getByText("Basic", { exact: true }).isVisible());
  ok("product page shows Pro starting price", await page.getByText("Mulai", { exact: true }).isVisible());
  ok("product page has live demo CTA", await page.getByRole("link", { name: "Coba demo sekarang" }).isVisible());
  await page.screenshot({ path: path.join(OUT, "S04-absensi-1440.png"), fullPage: true });

  // Demo, fresh state
  await page.goto(BASE + "/apps/absensi/demo", { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  await page.getByText("Lokasi siap").waitFor({ timeout: 5000 });
  ok("employee home renders with GPS ready", true);
  await page.screenshot({ path: path.join(OUT, "S05-absensi-employee-1440.png"), fullPage: true });

  // Check in with selfie
  await page.getByRole("button", { name: "Absen masuk" }).click();
  await page.getByRole("button", { name: "Ambil foto" }).click();
  await page.getByText("Wajah cocok").waitFor({ timeout: 5000 });
  await page.getByRole("button", { name: "Kirim absen" }).click();
  await page.getByText("Absen masuk tercatat").waitFor();
  ok("check-in recorded", await page.getByRole("button", { name: "Absen pulang" }).isVisible());

  // Sick leave without attachment -> error, with attachment -> sent
  await page.getByRole("navigation", { name: "Navigasi karyawan" }).getByRole("button", { name: "Pengajuan" }).click();
  await page.getByRole("button", { name: "Ajukan izin" }).click();
  await page.getByLabel("Jenis").selectOption("sick");
  await page.getByLabel("Alasan").fill("Demam tinggi sejak semalam");
  await page.getByRole("button", { name: "Kirim pengajuan" }).click();
  ok("sick leave requires attachment", await page.getByText("wajib melampirkan surat dokter").isVisible());
  await page.setInputFiles("#lv-file", { name: "surat-dokter-uji.jpg", mimeType: "image/jpeg", buffer: Buffer.from([0xff, 0xd8, 0xff]) });
  await page.getByRole("button", { name: "Kirim pengajuan" }).click();
  await page.getByText("Pengajuan dikirim ke Admin PT").waitFor();
  ok("sick leave submitted and pending", await page.getByText("surat-dokter-uji.jpg").isVisible());

  // Admin: today table + approve + reject
  await page.getByRole("radio", { name: /Admin PT/ }).click();
  await page.getByRole("heading", { name: "Hari ini", exact: true }).waitFor();
  const myRow = page.locator("tbody tr", { hasText: "Rina Wulandari" });
  ok("admin sees demo employee check-in", !(await myRow.innerText()).includes("Belum absen"));
  await page.screenshot({ path: path.join(OUT, "S05-absensi-admin-today-1440.png"), fullPage: true });

  await page.getByRole("navigation", { name: "Menu Admin PT" }).getByRole("button", { name: /Persetujuan/ }).click();
  const myCard = page.locator("li", { hasText: "surat-dokter-uji.jpg" });
  await myCard.getByRole("button", { name: "Setujui" }).click();
  await page.getByText("Pengajuan Rina Wulandari disetujui").waitFor();
  ok("admin approves employee sick leave", true);

  const budi = page.locator("li", { hasText: "Mengurus perpanjangan SIM" });
  await budi.getByRole("button", { name: "Tolak", exact: true }).click();
  await budi.getByRole("button", { name: "Tolak pengajuan" }).click();
  ok("reject requires a reason", await page.getByText("Tulis alasan penolakan").isVisible());
  await budi.getByLabel("Alasan penolakan").fill("Jadwal outlet penuh, mohon tukar hari.");
  await budi.getByRole("button", { name: "Tolak pengajuan" }).click();
  await page.getByText("Pengajuan Budi Santoso ditolak").waitFor();
  ok("admin rejects with reason", true);
  await page.screenshot({ path: path.join(OUT, "S05-absensi-admin-approvals-1440.png"), fullPage: true });

  // Back to employee: status changed. Sick approved today keeps check-in (not overwritten).
  await page.getByRole("radio", { name: /Karyawan/ }).click();
  await page.getByRole("navigation", { name: "Navigasi karyawan" }).getByRole("button", { name: "Pengajuan" }).click();
  const mine = page.locator("li", { hasText: "surat-dokter-uji.jpg" });
  ok("employee sees approval", (await mine.innerText()).includes("Disetujui"));

  // Persistence
  await page.reload({ waitUntil: "networkidle" });
  await page.getByText("Lokasi siap").waitFor({ timeout: 5000 });
  ok("state persists after reload", await page.getByRole("button", { name: "Absen pulang" }).isVisible());

  // Riwayat calendar
  await page.getByRole("navigation", { name: "Navigasi karyawan" }).getByRole("button", { name: "Riwayat" }).click();
  ok("history calendar renders", await page.getByRole("heading", { name: "Riwayat kehadiran" }).isVisible());
  await page.screenshot({ path: path.join(OUT, "S05-absensi-history-1440.png"), fullPage: true });
  await ctx.close();

  // Mobile
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mp = await m.newPage();
  watch(mp);
  for (const [id, url] of [["S04-absensi", "/apps/absensi"], ["S05-absensi-employee", "/apps/absensi/demo"]]) {
    await mp.goto(BASE + url, { waitUntil: "networkidle" });
    const ov = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(`390px no horizontal scroll ${url}`, ov <= 0, `overflow=${ov}px`);
    await mp.screenshot({ path: path.join(OUT, `${id}-390.png`), fullPage: false });
  }
  const navBox = await mp.getByRole("navigation", { name: "Navigasi karyawan" }).boundingBox();
  ok("390px bottom nav fully visible", navBox && navBox.y + navBox.height <= 844, `bottom=${navBox && Math.round(navBox.y + navBox.height)}`);
  await mp.getByRole("radio", { name: /Admin PT/ }).click();
  await mp.getByRole("heading", { name: "Hari ini", exact: true }).waitFor();
  const ov2 = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok("390px admin no page scroll", ov2 <= 0, `overflow=${ov2}px`);
  await mp.screenshot({ path: path.join(OUT, "S05-absensi-admin-390.png"), fullPage: true });
  await browser.close();

  ok("no console errors", errors.length === 0, errors.slice(0, 5).join(" | "));
  console.log(results.join("\n"));
  process.exit(results.some((r) => r.startsWith("FAIL")) ? 1 : 0);
})().catch((e) => {
  console.log(results.join("\n"));
  console.error("CRASH", e.message);
  process.exit(2);
});
