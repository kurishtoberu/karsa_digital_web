export const reportLabels = { in: "Uang masuk", out: "Uang keluar", result: "Hasil kerja" };
type ReportKind = keyof typeof reportLabels;

export type Report = {
  id: string;
  kind: ReportKind;
  note: string;
  amount: number;
};

export const budget = 5_000_000;
export const target = 24;

export function seedReports(): Report[] {
  return [
    { id: "seed-1", kind: "result", note: "Pesanan diselesaikan minggu ini", amount: 18 },
    { id: "seed-2", kind: "out", note: "Gaji dan operasional tim", amount: 3_350_000 },
    { id: "seed-3", kind: "out", note: "Belanja bahan baku", amount: 1_150_000 },
    { id: "seed-4", kind: "in", note: "Pembayaran pesanan pelanggan", amount: 8_750_000 },
  ];
}

export function addReport(reports: Report[], action: { type: "add"; report: Report }): Report[] {
  return [action.report, ...reports];
}

export function readReport(form: FormData): Omit<Report, "id"> | null {
  const kind = form.get("kind");
  const note = form.get("note");
  const amount = Number(form.get("amount"));
  if (kind !== "in" && kind !== "out" && kind !== "result") return null;
  if (typeof note !== "string" || !note.trim() || note.trim().length > 100) return null;
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > 999_999_999) return null;
  return { kind, note: note.trim(), amount };
}

export function summarizeReports(reports: Report[]) {
  const totals = { in: 0, out: 0, result: 0 };
  for (const report of reports) totals[report.kind] += report.amount;
  return { ...totals, cash: totals.in - totals.out };
}
