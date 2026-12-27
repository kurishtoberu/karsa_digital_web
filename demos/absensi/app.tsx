"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Clock, FlaskConical, RotateCcw, Send, ShieldCheck, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { ToastProvider, useToast } from "@/components/ui/toast";
import { useDemoStore } from "@/demos/store";
import { cn } from "@/lib/cn";
import { AdminApp } from "./admin";
import { EmployeeApp } from "./employee";
import { STORAGE_KEY, absensiReducer, seedAbsensi } from "./model";
import { TengWordmark } from "./ui";

type Role = "employee" | "admin";

const steps = [
  "Sebagai Karyawan, tekan Absen masuk (kamera & GPS disimulasikan).",
  "Buka Pengajuan → Ajukan izin. Untuk Sakit, lampirkan file apa saja.",
  "Pindah ke Admin: lihat diri Anda di tabel Hari ini, lalu setujui pengajuan di Persetujuan.",
  "Kembali ke Karyawan: status pengajuan sudah berubah.",
];

const timeNote = "Jam absen memakai jam sebenarnya (WIB). Bila mencoba di luar pukul 08.00, Anda akan tercatat Telat, persis seperti di aplikasi asli.";

function AbsensiDemo() {
  const [state, dispatch, reset] = useDemoStore(STORAGE_KEY, seedAbsensi, absensiReducer);
  const [role, setRole] = useState<Role>("employee");
  const [confirmReset, setConfirmReset] = useState(false);
  const toast = useToast();
  const pending = state.requests.filter((r) => r.status === "pending").length;
  const me = state.employees.find((e) => e.id === state.meId)!;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-surface text-fg [font-family:var(--font-poppins),var(--font-sans)]">
      {/* Demo bar */}
      <div data-demo-chrome className="z-30 flex shrink-0 flex-wrap items-center gap-x-2 gap-y-2 bg-highlight px-2 py-2 text-on-highlight sm:gap-x-4 sm:px-5">
        <Link href="/apps/absensi" className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 text-xs font-semibold hover:underline sm:min-h-0 sm:min-w-0" aria-label="Keluar dari demo">
          <ArrowLeft className="size-4" aria-hidden />
          <span className="hidden sm:inline">Keluar</span>
        </Link>
        <span className="hidden items-center gap-1.5 text-xs font-semibold md:inline-flex">
          <FlaskConical className="size-4" aria-hidden /> Demo Teng!: data fiktif, tersimpan hanya di browser Anda
        </span>
        <div role="radiogroup" aria-label="Lihat sebagai" className="flex rounded-teng bg-on-highlight/10 p-0.5 text-xs font-semibold [--k-focus:var(--k-ink)]">
          {(
            [
              ["employee", "Karyawan"],
              ["admin", "Admin"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={role === id}
              onClick={() => setRole(id)}
              className={cn("relative rounded-teng px-2 py-1.5 max-sm:min-h-11 sm:px-3", role === id ? "bg-teng-navy text-white" : "hover:bg-on-highlight/10")}
            >
              {label}
              {id === "employee" && <span className="max-sm:hidden"> · {me.name.split(" ")[0]}</span>}
              {id === "admin" && pending > 0 && (
                <span className="ml-1.5 rounded-full bg-danger px-1.5 text-[10px] text-white">
                  {pending}
                  <span className="sr-only"> pengajuan menunggu</span>
                </span>
              )}
            </button>
          ))}
        </div>
        <span className="ml-auto flex items-center gap-1 text-xs sm:gap-3 font-semibold">
          <button type="button" onClick={() => setConfirmReset(true)} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 hover:underline sm:min-h-0 sm:min-w-0">
            <RotateCcw className="size-3.5" aria-hidden /> <span className="max-sm:sr-only">Reset</span>
          </button>
          <Link href="/contact?app=absensi" className="inline-flex min-h-11 items-center gap-1 hover:underline sm:min-h-0">
            <Send className="size-3.5 max-sm:hidden" aria-hidden /> <span className="hidden sm:inline">Pakai Teng! di perusahaan saya</span>
            <span className="sm:hidden">Penawaran</span>
          </Link>
        </span>
      </div>

      {role === "employee" ? (
        <div className="flex min-h-0 flex-1 justify-center gap-10 sm:overflow-y-auto sm:px-6 sm:py-8">
          {/* Phone frame on larger screens, full-screen on phones */}
          <div className="flex h-full w-full flex-col overflow-hidden bg-bg sm:h-[780px] sm:max-h-full sm:w-[390px] sm:shrink-0 sm:rounded-[2rem] sm:border-[10px] sm:border-teng-dark sm:shadow-pop">
            <EmployeeApp state={state} dispatch={dispatch} />
          </div>
          <aside className="hidden w-80 shrink-0 self-center lg:block">
            <TengWordmark />
            <p className="mt-1 text-sm text-fg-muted">Tampilan karyawan, dirancang untuk ponsel.</p>
            <h2 className="mt-6 text-sm font-bold">Coba alur ini</h2>
            <ol className="mt-3 space-y-3">
              {steps.map((s, i) => (
                <li key={s} className="flex gap-3 text-sm">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-teng-navy text-xs font-bold text-white">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <div className="mt-6 space-y-2 rounded-teng border border-teng-line/60 bg-bg p-4 text-xs text-fg-muted">
              <p className="flex items-start gap-2">
                <Smartphone className="mt-0.5 size-4 shrink-0 text-teng-navy" aria-hidden />
                Di aplikasi asli, selfie dicocokkan dengan wajah terdaftar dan lokasi dicek via GPS ponsel.
              </p>
              <p className="flex items-start gap-2">
                <Clock className="mt-0.5 size-4 shrink-0 text-teng-navy" aria-hidden />
                {timeNote}
              </p>
              <p className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teng-navy" aria-hidden />
                Demo ini tidak meminta izin kamera atau lokasi, dan tidak mengirim data ke server.
              </p>
            </div>
          </aside>
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <AdminApp state={state} dispatch={dispatch} />
        </div>
      )}

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset data demo?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                reset();
                setConfirmReset(false);
                toast("Data demo dikembalikan ke awal", "info");
              }}
            >
              Reset
            </Button>
          </>
        }
      >
        <p className="text-sm text-fg-muted">Absen, pengajuan, dan persetujuan yang Anda buat akan dihapus.</p>
      </Modal>
    </div>
  );
}

export default function AbsensiApp() {
  return (
    <ToastProvider>
      <AbsensiDemo />
    </ToastProvider>
  );
}
