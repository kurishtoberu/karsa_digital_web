const { chromium } = require("playwright-core");
const path = require("path");

const BASE = "http://localhost:3123";
const OUT = process.argv[2];
const results = [];
const ok = (name, cond, extra = "") => results.push(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);

(async () => {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  const consoleErrors = [];
  const watch = (page) => {
    page.on("console", (m) => m.type() === "error" && consoleErrors.push(`${page.url()} :: ${m.text()}`));
    page.on("pageerror", (e) => consoleErrors.push(`${page.url()} :: ${e.message}`));
  };

  // ---------- desktop ----------
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  watch(page);

  const shots = [
    ["S01-home", "/"],
    ["S03-catalog", "/apps"],
    ["S04-inventory", "/apps/inventory"],
    ["S04-crm", "/apps/crm"],
    ["S06-contact", "/contact?app=pos"],
    ["S07-about", "/about"],
    ["S05-crm-demo-soon", "/apps/crm/demo"],
  ];
  for (const [id, url] of shots) {
    await page.goto(BASE + url, { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(OUT, `${id}-1440.png`), fullPage: true });
  }

  // 404 for unknown app
  const r404 = await page.goto(BASE + "/apps/tidak-ada");
  ok("unknown app returns 404", r404.status() === 404, `status=${r404.status()}`);

  // keyboard: mega menu
  await page.goto(BASE + "/");
  await page.getByRole("button", { name: "Aplikasi" }).focus();
  await page.keyboard.press("Enter");
  ok("mega menu opens with keyboard", await page.locator("#menu-aplikasi").isVisible());
  await page.keyboard.press("Escape");
  ok("mega menu closes with Escape", !(await page.locator("#menu-aplikasi").isVisible()));

  // catalog filter + empty state
  await page.goto(BASE + "/apps");
  await page.getByRole("button", { name: "SDM" }).click();
  ok("catalog filter SDM -> 1 app", (await page.locator("main ul > li").count()) === 1);
  await page.getByRole("button", { name: "Semua" }).click();
  await page.getByPlaceholder("Cari aplikasi…").fill("zzzz");
  ok("catalog empty state", await page.getByText("Tidak ada aplikasi yang cocok").isVisible());

  // contact form: prefill, validation, value retention, success
  await page.goto(BASE + "/contact?app=pos");
  ok("contact prefill app=pos", (await page.getByLabel("Aplikasi yang diminati").inputValue()) === "pos");
  await page.getByLabel("Nama lengkap").fill("Budi Santoso");
  await page.getByLabel("Email kerja").fill("budi@");
  await page.getByLabel("Nomor WhatsApp").fill("0812 3456 7890");
  await page.getByRole("button", { name: "Kirim permintaan" }).click();
  await page.getByText("Format email belum benar").waitFor({ timeout: 5000 });
  ok("contact shows email error", true);
  ok("contact shows consent error", await page.getByText("Centang persetujuan").isVisible());
  ok("contact keeps typed name after error", (await page.getByLabel("Nama lengkap").inputValue()) === "Budi Santoso");
  ok("contact keeps app after error", (await page.getByLabel("Aplikasi yang diminati").inputValue()) === "pos");
  await page.getByLabel("Email kerja").fill("budi@majubersama.co.id");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Kirim permintaan" }).click();
  await page.getByText("pesan Anda sudah kami terima").waitFor({ timeout: 5000 });
  ok("contact success state", true);

  // demo: inventory
  await page.goto(BASE + "/apps/inventory/demo", { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Dashboard" }).waitFor();
  ok("demo dashboard renders", await page.getByText("Nilai persediaan").isVisible());
  await page.screenshot({ path: path.join(OUT, "S05-inventory-dashboard-1440.png"), fullPage: true });

  await page.getByRole("button", { name: "Produk", exact: true }).click();
  const before = await page.locator("tbody tr").count();
  await page.getByRole("button", { name: "Tambah produk" }).first().click();
  await page.getByLabel("SKU").fill("MBR-099");
  await page.getByLabel("Nama produk").fill("Matcha Bubuk Premium 500g");
  await page.getByLabel("Harga beli (Rp)").fill("90000");
  await page.getByLabel("Harga jual (Rp)").fill("125000");
  await page.getByLabel("Stok awal").fill("3");
  await page.getByRole("button", { name: "Simpan" }).click();
  await page.getByText("Produk ditambahkan").waitFor();
  ok("demo add product", (await page.locator("tbody tr").count()) === before + 1);

  // duplicate SKU validation
  await page.getByRole("button", { name: "Tambah produk" }).first().click();
  await page.getByLabel("SKU").fill("MBR-001");
  await page.getByRole("button", { name: "Simpan" }).click();
  ok("demo duplicate SKU blocked", await page.getByText("SKU sudah dipakai").isVisible());
  await page.getByRole("button", { name: "Batal" }).click();

  // stock out more than available
  await page.getByRole("button", { name: "Stok keluar Matcha Bubuk Premium 500g" }).click();
  await page.getByLabel("Jumlah (kg)").or(page.getByLabel("Jumlah (pcs)")).fill("10");
  await page.getByRole("button", { name: "Simpan" }).click();
  ok("demo blocks stock out beyond stock", await page.getByText("Stok tidak cukup").isVisible());
  await page.getByRole("button", { name: "Batal" }).click();

  // stock in
  await page.getByRole("button", { name: "Stok masuk Matcha Bubuk Premium 500g" }).click();
  await page.getByLabel(/^Jumlah/).fill("7");
  await page.getByLabel("Keterangan").fill("PO uji");
  await page.getByRole("button", { name: "Simpan" }).click();
  await page.getByText("Stok masuk 7 dicatat").waitFor();
  const row = page.locator("tbody tr", { hasText: "Matcha Bubuk Premium 500g" });
  ok("demo stock in updates row", (await row.innerText()).includes("10"));

  // persistence
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Pergerakan stok" }).click();
  ok("demo persists after reload", await page.getByText("PO uji").isVisible());

  // reset
  await page.getByRole("button", { name: "Reset demo" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Reset" }).click();
  ok("demo reset clears changes", !(await page.getByText("PO uji").isVisible()));

  await ctx.close();

  // ---------- mobile 390 ----------
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mp = await m.newPage();
  watch(mp);
  for (const [id, url] of [
    ["S01-home", "/"],
    ["S03-catalog", "/apps"],
    ["S04-inventory", "/apps/inventory"],
    ["S06-contact", "/contact"],
    ["S05-inventory-dashboard", "/apps/inventory/demo"],
  ]) {
    await mp.goto(BASE + url, { waitUntil: "networkidle" });
    const overflow = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(`390px no horizontal scroll ${url}`, overflow <= 0, `overflow=${overflow}px`);
    await mp.screenshot({ path: path.join(OUT, `${id}-390.png`), fullPage: true });
  }
  // mobile drawer
  await mp.goto(BASE + "/");
  await mp.getByRole("button", { name: "Buka menu" }).click();
  ok("mobile drawer opens", await mp.locator("#drawer-menu").isVisible());
  // demo products table at mobile
  await mp.goto(BASE + "/apps/inventory/demo", { waitUntil: "networkidle" });
  await mp.getByRole("button", { name: "Produk", exact: true }).click();
  const ov = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok("390px demo products no page scroll", ov <= 0, `overflow=${ov}px`);
  ok("390px product actions visible", await mp.getByRole("button", { name: "Stok masuk Biji Kopi Arabika 1kg" }).isVisible());
  await mp.screenshot({ path: path.join(OUT, "S05-inventory-products-390.png"), fullPage: true });

  await browser.close();

  const unexpected = consoleErrors.filter((e) => !e.includes("/apps/tidak-ada"));
  ok("no console errors (excluding deliberate 404)", unexpected.length === 0, unexpected.slice(0, 5).join(" | "));
  console.log(results.join("\n"));
  process.exit(results.some((r) => r.startsWith("FAIL")) ? 1 : 0);
})().catch((e) => {
  console.log(results.join("\n"));
  console.error("CRASH", e.message);
  process.exit(2);
});
