"use client";

import { useState } from "react";
import { CalendarClock, CheckCircle2, Clock, FileText, Inbox, LayoutDashboard, UserCheck, UserX, Users } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import {
  SHIFT,
  duration,
  findDay,
  hm,
  isSunday,
  methodLabel,
  requestTypeLabel,
  today,
  type AbsensiAction,
  type AbsensiState,
  type Day,
  type Request,
} from "./model";
import { Avatar, Chip, DayChip, RequestChip, TButton, TCard, TengWordmark, tInput } from "./ui";

export type AdminView = "hari-ini" | "kehadiran" | "persetujuan";

const longDate = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", weekday: "long", day: "numeric", month: "long", year: "numeric" });
const shortDate = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short" });
const stamp = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const d = (date: string) => new Date(`${date}T12:00:00+07:00`);
const shiftLabel = `${SHIFT.name} ${SHIFT.start.replace(":", ".")}–${SHIFT.end.replace(":", ".")}`;

export function AdminApp({ state, dispatch }: { state: AbsensiState; dispatch: (a: AbsensiAction) => void }) {
  const [view, setView] = useState<AdminView>("hari-ini");
  const pending = state.requests.filter((r) => r.status === "pending").length;

  const nav: { id: AdminView; label: string; icon: typeof Inbox; badge?: number }[] = [
    { id: "hari-ini", label: "Hari ini", icon: LayoutDashboard },
    { id: "kehadiran", label: "Kehadiran", icon: Clock },
    { id: "persetujuan", label: "Persetujuan", icon: Inbox, badge: pending },
  ];

  return (
    <div className="flex min-h-full flex-col bg-surface lg:flex-row">
      <aside className="border-b border-border bg-bg lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="hidden px-5 pb-2 pt-5 lg:block">
          <TengWordmark />
          <p className="text-[11px] text-fg-muted">by Karsa Digital Nusantara</p>
          <div className="mt-4 rounded-teng bg-teng-soft px-3 py-2">
            <p className="text-[11px] text-fg-muted">Perusahaan</p>
            <p className="text-sm font-bold text-teng-navy">PT Maju Bersama</p>
            <p className="text-[11px] text-fg-muted">MBR · WIB</p>
          </div>
          <p className="mt-5 text-[11px] font-bold uppercase tracking-wider text-fg-muted">Operasional</p>
        </div>
        <nav aria-label="Menu Admin PT" className="overflow-x-auto px-2 py-2 lg:py-1">
          <ul className="flex gap-1 lg:flex-col">
            {nav.map((n) => {
              const active = view === n.id;
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => setView(n.id)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex w-full items-center gap-2.5 whitespace-nowrap rounded-teng px-3 py-2 text-sm font-semibold",
                      active ? "bg-teng-navy text-white" : "text-fg-muted hover:bg-surface hover:text-fg",
                    )}
                  >
                    <n.icon className="size-4" aria-hidden />
                    {n.label}
                    {n.badge ? (
                      <span className={cn("ml-auto rounded-full px-1.5 text-[11px] font-bold", active ? "bg-white text-teng-navy" : "bg-danger text-white")}>
                        {n.badge}
                        <span className="sr-only"> menunggu</span>
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
        <p className="hidden px-5 pt-4 text-xs text-fg-muted lg:block">
          Di Teng! asli juga ada: Jadwal, Lokasi &amp; QR, Metode absensi, Shift, Cuti &amp; libur, Alur persetujuan, Karyawan, Import/Export.
        </p>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6">
        {view === "hari-ini" && <HariIni state={state} goApprovals={() => setView("persetujuan")} />}
        {view === "kehadiran" && <Kehadiran state={state} />}
        {view === "persetujuan" && <Persetujuan state={state} dispatch={dispatch} />}
      </main>
    </div>
  );
}

// ------------------------------- Hari ini -------------------------------

function Stat({ label, value, icon: Icon, tone }: { label: string; value: number; icon: typeof Users; tone?: string }) {
  return (
    <TCard className="p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-fg-muted">{label}</p>
        <Icon className={cn("size-4", tone ?? "text-fg-muted")} aria-hidden />
      </div>
      <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
    </TCard>
  );
}

function AttendanceRows({ state, date, showOut }: { state: AbsensiState; date: string; showOut?: boolean }) {
  const loc = (id: string) => state.locations.find((l) => l.id === id)!;
  return (
    <div className="overflow-x-auto rounded-teng border border-teng-line/60 bg-bg">
      <table className="w-full min-w-[680px] text-sm">
        <caption className="sr-only">Kehadiran {longDate.format(d(date))}</caption>
        <thead className="bg-teng-soft text-left text-xs text-teng-navy">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">Karyawan</th>
            <th scope="col" className="px-4 py-3 font-semibold">Jadwal</th>
            <th scope="col" className="px-4 py-3 font-semibold">Masuk</th>
            {showOut && <th scope="col" className="px-4 py-3 font-semibold">Pulang</th>}
            {showOut && <th scope="col" className="px-4 py-3 font-semibold">Durasi</th>}
            <th scope="col" className="px-4 py-3 font-semibold">Metode</th>
            {!showOut && <th scope="col" className="px-4 py-3 font-semibold">Lokasi</th>}
            <th scope="col" className="px-4 py-3 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {state.employees.map((e) => {
            const day: Day | undefined = findDay(state.days, e.id, date);
            const status = day?.status ?? null;
            return (
              <tr key={e.id} className={cn("border-t border-border", e.id === state.meId && "bg-highlight/10")}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={e.name} className="size-8" />
                    <div>
                      <p className="font-semibold">
                        {e.name}
                        {e.id === state.meId && <span className="ml-1.5 text-[11px] font-semibold text-warning">(Anda di demo)</span>}
                      </p>
                      <p className="text-xs text-fg-muted">{e.title}</p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-fg-muted">{shiftLabel}</td>
                <td className="whitespace-nowrap px-4 py-3 tabular-nums">
                  {hm(day?.inAt)}
                  {day?.lateMin ? <span className="block text-xs text-warning">+{day.lateMin} mnt</span> : null}
                </td>
                {showOut && <td className="whitespace-nowrap px-4 py-3 tabular-nums">{hm(day?.outAt)}</td>}
                {showOut && <td className="whitespace-nowrap px-4 py-3 tabular-nums text-fg-muted">{duration(day?.inAt, day?.outAt)}</td>}
                <td className="whitespace-nowrap px-4 py-3 text-fg-muted">{day?.method ? methodLabel[day.method] : "–"}</td>
                {!showOut && (
                  <td className="whitespace-nowrap px-4 py-3 text-fg-muted">
                    {day?.distance != null ? `${loc(e.locationId).name} · ${day.distance} m` : day?.note ?? "–"}
                  </td>
                )}
                <td className="px-4 py-3">
                  <DayChip status={status} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function HariIni({ state, goApprovals }: { state: AbsensiState; goApprovals: () => void }) {
  const t = today();
  const days = state.employees.map((e) => findDay(state.days, e.id, t));
  const checkedIn = days.filter((x) => x?.inAt).length;
  const late = days.filter((x) => x?.status === "late").length;
  const away = days.filter((x) => x && ["leave", "sick", "visit"].includes(x.status)).length;
  const notYet = days.filter((x) => !x).length;
  const pending = state.requests.filter((r) => r.status === "pending");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">Hari ini</h1>
        <p className="text-sm text-fg-muted">{longDate.format(new Date())}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        <Stat label="Terjadwal" value={state.employees.length} icon={Users} />
        <Stat label="Sudah masuk" value={checkedIn} icon={UserCheck} tone="text-success" />
        <Stat label="Telat" value={late} icon={CalendarClock} tone="text-warning" />
        <Stat label="Belum absen" value={notYet} icon={UserX} tone="text-danger" />
        <Stat label="Izin / sakit / visit" value={away} icon={FileText} tone="text-teng-navy" />
      </div>

      <div className="grid gap-5 2xl:grid-cols-[1fr_320px]">
        <section>
          <h2 className="mb-3 text-sm font-bold">Kehadiran hari ini</h2>
          <AttendanceRows state={state} date={t} />
        </section>
        <section>
          <TCard className="p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Persetujuan</h2>
              <button type="button" onClick={goApprovals} className="text-sm font-semibold text-teng-navy hover:underline">
                Buka inbox
              </button>
            </div>
            {pending.length === 0 ? (
              <p className="mt-3 text-sm text-fg-muted">Tidak ada yang menunggu persetujuan.</p>
            ) : (
              <ul className="mt-2 divide-y divide-border">
                {pending.slice(0, 4).map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{state.employees.find((e) => e.id === r.employeeId)?.name}</span>
                      <span className="text-xs text-fg-muted">{requestTypeLabel[r.type]}</span>
                    </span>
                    <RequestChip status={r.status} />
                  </li>
                ))}
              </ul>
            )}
          </TCard>
        </section>
      </div>
    </div>
  );
}

// ------------------------------- Kehadiran -------------------------------

function Kehadiran({ state }: { state: AbsensiState }) {
  const t = today();
  const [date, setDate] = useState(t);
  const sunday = isSunday(date);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Kehadiran</h1>
          <p className="text-sm text-fg-muted">{longDate.format(d(date))}</p>
        </div>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Tanggal
          <input type="date" value={date} max={t} onChange={(e) => e.target.value && setDate(e.target.value)} className={cn(tInput, "w-auto py-2")} />
        </label>
      </div>
      {sunday ? (
        <TCard className="p-6 text-center text-sm text-fg-muted">Hari Minggu: libur, tidak ada jadwal.</TCard>
      ) : (
        <AttendanceRows state={state} date={date} showOut />
      )}
      <p className="text-xs text-fg-muted">Di Teng! asli, rekap ini bisa diekspor ke Excel dan dikunci per periode (tutup buku) sebelum payroll.</p>
    </div>
  );
}

// ------------------------------ Persetujuan ------------------------------

function Persetujuan({ state, dispatch }: { state: AbsensiState; dispatch: (a: AbsensiAction) => void }) {
  const [tab, setTab] = useState<"pending" | "done">("pending");
  const list = state.requests
    .filter((r) => (tab === "pending" ? r.status === "pending" : r.status !== "pending"))
    .sort((a, b) => (tab === "pending" ? a.createdAt.localeCompare(b.createdAt) : (b.decidedAt ?? "").localeCompare(a.decidedAt ?? "")));
  const pendingCount = state.requests.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">Persetujuan</h1>
      <div role="tablist" aria-label="Status pengajuan" className="flex gap-1 border-b border-border">
        {(
          [
            ["pending", `Menunggu (${pendingCount})`],
            ["done", "Sudah diproses"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn("-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold", tab === id ? "border-teng-navy text-teng-navy" : "border-transparent text-fg-muted hover:text-fg")}
          >
            {label}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <TCard className="flex flex-col items-center gap-2 p-8 text-center">
          <CheckCircle2 className="size-8 text-success" aria-hidden />
          <p className="text-sm text-fg-muted">{tab === "pending" ? "Tidak ada yang menunggu persetujuan." : "Belum ada pengajuan yang diproses."}</p>
        </TCard>
      ) : (
        <ul className="grid gap-3 xl:grid-cols-2">
          {list.map((r) => (
            <li key={r.id}>
              <RequestCard state={state} r={r} dispatch={dispatch} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RequestCard({ state, r, dispatch }: { state: AbsensiState; r: Request; dispatch: (a: AbsensiAction) => void }) {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const toast = useToast();
  const emp = state.employees.find((e) => e.id === r.employeeId)!;
  const range = r.from === r.to ? longDate.format(d(r.from)) : `${shortDate.format(d(r.from))} – ${shortDate.format(d(r.to))}`;

  function decide(status: "approved" | "rejected") {
    if (status === "rejected" && note.trim().length < 3) {
      toast("Tulis alasan penolakan", "danger");
      return;
    }
    dispatch({ type: "request/decide", id: r.id, status, note: note.trim(), at: new Date().toISOString() });
    toast(status === "approved" ? `Pengajuan ${emp.name} disetujui` : `Pengajuan ${emp.name} ditolak`, status === "approved" ? "success" : "info");
  }

  return (
    <TCard className={cn("h-full p-4", r.employeeId === state.meId && r.status === "pending" && "border-highlight")}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Avatar name={emp.name} />
          <div>
            <p className="font-semibold">
              {emp.name}
              {r.employeeId === state.meId && <span className="ml-1.5 text-[11px] font-semibold text-warning">(Anda di demo)</span>}
            </p>
            <p className="text-xs text-fg-muted">
              {emp.title} · diajukan {stamp.format(new Date(r.createdAt))}
            </p>
          </div>
        </div>
        <Chip kind={r.type === "correction" ? "late" : "leave"}>{requestTypeLabel[r.type]}</Chip>
      </div>
      <dl className="mt-3 space-y-1 text-sm">
        <div className="flex gap-2">
          <dt className="w-20 shrink-0 text-fg-muted">Tanggal</dt>
          <dd>{range}</dd>
        </div>
        {r.correction && (
          <div className="flex gap-2">
            <dt className="w-20 shrink-0 text-fg-muted">Koreksi</dt>
            <dd>
              Jam {r.correction.field === "in" ? "masuk" : "pulang"} {r.correction.time.replace(":", ".")}
            </dd>
          </div>
        )}
        <div className="flex gap-2">
          <dt className="w-20 shrink-0 text-fg-muted">Alasan</dt>
          <dd>{r.reason}</dd>
        </div>
        {r.attachment && (
          <div className="flex gap-2">
            <dt className="w-20 shrink-0 text-fg-muted">Lampiran</dt>
            <dd className="inline-flex items-center gap-1.5">
              <FileText className="size-3.5" aria-hidden /> {r.attachment} <span className="text-xs text-fg-muted">(contoh)</span>
            </dd>
          </div>
        )}
      </dl>

      {r.status === "pending" ? (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          {rejecting && (
            <label className="block text-sm font-semibold">
              Alasan penolakan
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={300} className={cn(tInput, "mt-1.5")} autoFocus />
            </label>
          )}
          <div className="flex gap-2">
            {rejecting ? (
              <>
                <TButton variant="outline" onClick={() => setRejecting(false)}>
                  Batal
                </TButton>
                <TButton variant="danger" className="flex-1" onClick={() => decide("rejected")}>
                  Tolak pengajuan
                </TButton>
              </>
            ) : (
              <>
                <TButton variant="outline" onClick={() => setRejecting(true)}>
                  Tolak
                </TButton>
                <TButton className="flex-1" onClick={() => decide("approved")}>
                  Setujui
                </TButton>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3 text-xs text-fg-muted">
          <RequestChip status={r.status} />
          {r.decidedAt && <span>{stamp.format(new Date(r.decidedAt))}</span>}
          {r.decisionNote && <span className="w-full text-fg">“{r.decisionNote}”</span>}
        </div>
      )}
    </TCard>
  );
}
