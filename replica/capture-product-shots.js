// Captures marketing screenshots of our own live demos into public/screens/.
// Run against `next start -p 3123`:  node replica/capture-product-shots.js <repo>/public/screens [ringkasin|inventory|absensi]
// BASE and CHANNEL override the server address and browser (e.g. BASE=http://localhost:3000 CHANNEL=chrome).
const { chromium } = require("playwright-core");
const path = require("path");

const BASE = process.env.BASE || "http://localhost:3123";
const OUT = process.argv[2];
const ONLY = process.argv[3];
const want = (app) => !ONLY || ONLY === app;
// nextjs-portal: the dev-mode indicator, present only when shooting against `next dev`.
const HIDE = "[data-demo-chrome],nextjs-portal{display:none!important}";

async function cleanStart(page, url) {
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
}

// Rina checked in on time today, so the hero shot shows "Hadir" instead of a late afternoon check-in.
async function tengNiceState(page) {
  await page.evaluate(() => {
    const key = "karsa-demo:absensi:v1";
    const s = JSON.parse(localStorage.getItem(key));
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    s.days = s.days.filter((d) => !(d.employeeId === "e1" && d.date === today));
    s.days.push({ employeeId: "e1", date: today, status: "present", inAt: new Date(`${today}T07:56:00+07:00`).toISOString(), method: "selfie", distance: 42 });
    localStorage.setItem(key, JSON.stringify(s));
  });
  await page.reload({ waitUntil: "networkidle" });
}

(async () => {
  const browser = await chromium.launch({ channel: process.env.CHANNEL || "msedge", headless: true });

  // ---- desktop shots ----
  const desk = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
  const p = await desk.newPage();

  if (want("ringkasin")) {
    await cleanStart(p, "/apps/ringkasin/demo");
    await p.getByText("Sisa kas").first().waitFor();
    await p.addStyleTag({ content: HIDE });
    await p.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "ringkasin-summary.jpg") });
    await p.getByRole("button", { name: "Data", exact: true }).click();
    await p.getByRole("heading", { name: "Catat laporan" }).waitFor();
    await p.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "ringkasin-data.jpg") });
  }

  if (want("inventory")) {
  await cleanStart(p, "/apps/inventory/demo");
  await p.getByText("Nilai persediaan").waitFor();
  await p.addStyleTag({ content: HIDE });
  await p.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "inventory-dashboard.jpg") });
  await p.getByRole("button", { name: "Produk", exact: true }).click();
  await p.locator("tbody tr").first().waitFor();
  await p.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "inventory-products.jpg") });
  await p.getByRole("button", { name: "Pergerakan stok" }).click();
  await p.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "inventory-movements.jpg") });
  }

  if (want("absensi")) {

  await cleanStart(p, "/apps/absensi/demo");
  await tengNiceState(p);
  await p.getByRole("radio", { name: /Admin/ }).click();
  await p.getByRole("heading", { name: "Hari ini", exact: true }).waitFor();
  await p.addStyleTag({ content: HIDE });
  await p.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "teng-admin-today.jpg") });
  await p.getByRole("navigation", { name: "Menu Admin" }).getByRole("button", { name: /Persetujuan/ }).click();
  await p.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "teng-admin-approvals.jpg") });
  }
  await desk.close();

  // ---- phone shots ----
  const phone = await browser.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const m = await phone.newPage();

  if (want("ringkasin")) {
    await cleanStart(m, "/apps/ringkasin/demo");
    await m.getByText("Sisa kas").first().waitFor();
    await m.addStyleTag({ content: HIDE });
    await m.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "ringkasin-phone.jpg") });
    await m.getByRole("button", { name: "Data", exact: true }).click();
    await m.getByRole("heading", { name: "Catat laporan" }).waitFor();
    await m.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "ringkasin-data-phone.jpg") });
  }

  if (want("inventory")) {
    await cleanStart(m, "/apps/inventory/demo");
    await m.getByText("Nilai persediaan").waitFor();
    await m.addStyleTag({ content: HIDE });
    await m.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "inventory-phone.jpg") });
    await m.getByRole("button", { name: "Produk", exact: true }).click();
    await m.locator("main").getByText("Kopi Susu Botol").first().waitFor();
    await m.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "inventory-products-phone.jpg") });
    await m.getByRole("button", { name: "Pergerakan stok" }).click();
    await m.waitForTimeout(300);
    await m.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "inventory-movements-phone.jpg") });
  }

  if (want("absensi")) {
  await cleanStart(m, "/apps/absensi/demo");
  await tengNiceState(m);
  await m.addStyleTag({ content: HIDE });
  await m.getByText("Lokasi siap").waitFor();
  await m.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "teng-employee-home.jpg") });
  await m.getByRole("navigation", { name: "Navigasi karyawan" }).getByRole("button", { name: "Riwayat" }).click();
  await m.getByRole("heading", { name: "Riwayat kehadiran" }).waitFor();
  await m.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "teng-employee-history.jpg") });
  await m.getByRole("navigation", { name: "Navigasi karyawan" }).getByRole("button", { name: "Pengajuan" }).click();
  await m.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "teng-employee-requests.jpg") });
  // The role switch lives in the demo chrome, which HIDE removed: reload, switch, then hide again.
  await cleanStart(m, "/apps/absensi/demo");
  await tengNiceState(m);
  await m.getByRole("radio", { name: /Admin/ }).click();
  await m.getByRole("heading", { name: "Hari ini", exact: true }).waitFor();
  await m.addStyleTag({ content: HIDE });
  await m.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "teng-admin-today-phone.jpg") });
  await m.getByRole("navigation", { name: "Menu Admin" }).getByRole("button", { name: /Persetujuan/ }).click();
  await m.waitForTimeout(300);
  await m.screenshot({ type: "jpeg", quality: 85, path: path.join(OUT, "teng-admin-approvals-phone.jpg") });
  }
  await phone.close();

  await browser.close();
  console.log("done");
})().catch((e) => {
  console.error("CRASH", e.message);
  process.exit(2);
});
