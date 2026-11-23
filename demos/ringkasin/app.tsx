"use client";

import { useState, type FormEvent } from "react";
import { ArrowDownLeft, ArrowUpRight, ClipboardList, LayoutDashboard, ListChecks, Plus, Wallet } from "lucide-react";
import { DemoShell, type DemoView } from "@/components/demo/demo-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InputField, SelectField } from "@/components/ui/field";
import { StatCard } from "@/components/ui/stat-card";
import { ToastProvider, useToast } from "@/components/ui/toast";
import { formatIdr } from "@/content/apps";
import { newId, useDemoStore } from "@/demos/store";
import { addReport, budget, readReport, reportLabels, seedReports, summarizeReports, target } from "./model";

const views: DemoView[] = [
  { id: "summary", label: "Ringkasan", icon: LayoutDashboard },
  { id: "data", label: "Data", icon: ClipboardList },
];
const reportOptions = Object.entries(reportLabels).map(([value, label]) => ({ value, label }));

function RingkasinDemo() {
  const [reports, dispatch, reset] = useDemoStore("karsa-demo:ringkasin:v1", seedReports, addReport);
  const [view, setView] = useState("summary");
  const [kind, setKind] = useState("in");
  const [error, setError] = useState("");
  const toast = useToast();
  const totals = summarizeReports(reports);
  const usage = Math.round((totals.out / budget) * 100);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const report = readReport(new FormData(event.currentTarget));
    if (!report) {
      setError("Isi keterangan dan jumlah bulat antara 1 dan 999.999.999.");
      return;
    }
    dispatch({ type: "add", report: { ...report, id: newId() } });
    event.currentTarget.reset();
    setError("");
    toast("Laporan tersimpan dan ringkasan diperbarui.");
  }

  return (
    <DemoShell
      slug="ringkasin"
      appName="Ringkasin!"
      views={views}
      active={view}
      onChange={setView}
      onReset={() => { reset(); setError(""); setKind("in"); setView("summary"); }}
      actions={view === "summary" && (
        <Button size="sm" onClick={() => setView("data")}>
          <Plus className="size-4" aria-hidden /> Catat laporan
        </Button>
      )}
    >
      {view === "summary" ? (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Sisa kas" value={formatIdr(totals.cash)} icon={Wallet} />
            <StatCard label="Uang masuk" value={formatIdr(totals.in)} icon={ArrowDownLeft} />
            <StatCard label="Uang keluar" value={formatIdr(totals.out)} icon={ArrowUpRight} />
            <StatCard label="Pesanan selesai" value={`${totals.result} pesanan`} icon={ListChecks} />
          </div>
          <Card className="p-5">
            <h2 className="text-lg font-bold">Anggaran &amp; capaian</h2>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold">Anggaran operasional</h3>
                  {totals.out >= budget * 0.9 && <Badge tone="warning">Perlu dicek</Badge>}
                </div>
                <p className="mt-1 text-sm text-fg-muted">{formatIdr(totals.out)} dari {formatIdr(budget)} ({usage}%)</p>
                <progress aria-label="Anggaran operasional terpakai" className="mt-2 block h-2 w-full appearance-none overflow-hidden rounded-full bg-surface-2 [&::-webkit-progress-bar]:bg-surface-2 [&::-webkit-progress-value]:bg-app-ringkasin [&::-moz-progress-bar]:bg-app-ringkasin" value={Math.min(totals.out, budget)} max={budget} />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Target pesanan</h3>
                <p className="mt-1 text-sm text-fg-muted">{totals.result} dari {target} pesanan</p>
                <progress aria-label="Capaian target pesanan" className="mt-2 block h-2 w-full appearance-none overflow-hidden rounded-full bg-surface-2 [&::-webkit-progress-bar]:bg-surface-2 [&::-webkit-progress-value]:bg-app-ringkasin [&::-moz-progress-bar]:bg-app-ringkasin" value={Math.min(totals.result, target)} max={target} />
              </div>
            </div>
          </Card>
        </div>
      ) : (
        <Card className="p-5">
          <h2 className="text-lg font-bold">Catat laporan</h2>
          <form onSubmit={save} className="mt-4 grid gap-4 sm:grid-cols-2">
            <SelectField label="Jenis laporan" name="kind" options={reportOptions} value={kind} onChange={(event) => setKind(event.target.value)} />
            <InputField label={kind === "result" ? "Jumlah pesanan" : "Jumlah (Rp)"} name="amount" type="number" required min={1} max={999_999_999} step={1} />
            <InputField label="Keterangan" name="note" required maxLength={100} className="sm:col-span-2" />
            {error && <p role="alert" className="text-sm text-danger sm:col-span-2">{error}</p>}
            <div><Button type="submit">Simpan laporan</Button></div>
          </form>
        </Card>
      )}

      <Card className="mt-5 p-5">
        <h2 className="text-lg font-bold">Riwayat laporan</h2>
        <ul className="mt-3 divide-y divide-border">
          {(view === "summary" ? reports.slice(0, 4) : reports).map((report) => (
            <li key={report.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
              <div className="min-w-0">
                <p className="break-words font-semibold">{report.note}</p>
                <p className="text-fg-muted">{reportLabels[report.kind]}</p>
              </div>
              <p className="font-semibold tabular-nums">
                {report.kind === "result" ? `${report.amount} pesanan` : formatIdr(report.amount)}
              </p>
            </li>
          ))}
        </ul>
      </Card>
    </DemoShell>
  );
}

export default function RingkasinApp() {
  return <ToastProvider><RingkasinDemo /></ToastProvider>;
}
