// Run: node --test scripts/custom-brief.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { customBriefMessage } from "../content/custom.ts";

test("lists every answer, by label", () => {
  assert.equal(
    customBriefMessage({ type: "portal", need: " Cek status & tagihan ", name: "Rina", timeline: "1–3 bulan", budget: "Belum tahu" }),
    "Halo Karsa, saya ingin membuat aplikasi custom.\n\nNama: Rina\nJenis aplikasi: Portal pelanggan\nKebutuhan: Cek status & tagihan\nTarget waktu: 1–3 bulan\nKisaran budget: Belum tahu",
  );
});

test("drops optional answers left empty", () => {
  const message = customBriefMessage({ type: "other", need: "Aplikasi antrean", name: "Budi", timeline: "", budget: "" });
  assert.doesNotMatch(message, /Target waktu|Kisaran budget/);
});
