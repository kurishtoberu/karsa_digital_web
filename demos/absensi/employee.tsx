"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CalendarDays,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Home,
  Inbox,
  Loader2,
  MapPin,
  Plus,
  QrCode,
  ScanFace,
  Upload,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { newId } from "@/demos/store";
import { dayKey } from "@/demos/time";
import { cn } from "@/lib/cn";
import {
  SHIFT,
  datesBetween,
  duration,
  findDay,
  hm,
  isSunday,
  methodLabel,
  requestTypeLabel,
  shiftDate,
  today,
  type AbsensiAction,
  type AbsensiState,
  type Request,
  type RequestType,
} from "./model";
import { Avatar, DayChip, RequestChip, TButton, TCard, TField, TengWordmark, dayDotClass, tInput } from "./ui";

type Tab = "beranda" | "riwayat" | "pengajuan";

const longDate = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", weekday: "long", day: "numeric", month: "long", year: "numeric" });
const shortDate = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short" });
const clockFmt = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
const hourFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", hour12: false });

function d(date: string) {
  return new Date(`${date}T12:00:00+07:00`);
}

function greeting(now: Date) {
  const h = Number(hourFmt.format(now));
  if (h < 11) return "Selamat pagi";
  if (h < 15) return "Selamat siang";
  if (h < 18) return "Selamat sore";
  return "Selamat malam";
}

function rangeLabel(r: Request) {
  return r.from === r.to ? shortDate.format(d(r.from)) : `${shortDate.format(d(r.from))} – ${shortDate.format(d(r.to))}`;
}

// =====================================================================

export function EmployeeApp({ state, dispatch }: { state: AbsensiState; dispatch: (a: AbsensiAction) => void }) {
  const [tab, setTab] = useState<Tab>("beranda");
  const [applying, setApplying] = useState(false);
  const me = state.employees.find((e) => e.id === state.meId)!;
  const myRequests = state.requests.filter((r) => r.employeeId === me.id);

  const nav: { id: Tab; label: string; icon: typeof Home }[] = [
    { id: "beranda", label: "Beranda", icon: Home },
    { id: "riwayat", label: "Riwayat", icon: CalendarDays },
    { id: "pengajuan", label: "Pengajuan", icon: Inbox },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <header className="flex items-center justify-between border-b border-border bg-bg px-4 py-3">
        <TengWordmark />
        <span className="flex items-center gap-2 text-right">
          <span className="leading-tight">
            <span className="block text-sm font-semibold">{me.name}</span>
            <span className="block text-xs text-fg-muted">{me.title}</span>
          </span>
          <Avatar name={me.name} />
        </span>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {tab === "beranda" && (
          <Beranda
            state={state}
            dispatch={dispatch}
            onApply={() => {
              setTab("pengajuan");
              setApplying(true);
            }}
            onAllRequests={() => setTab("pengajuan")}
          />
        )}
        {tab === "riwayat" && <Riwayat state={state} dispatch={dispatch} />}
        {tab === "pengajuan" &&
          (applying ? (
            <ApplyLeave
              dispatch={dispatch}
              meId={me.id}
              onDone={() => setApplying(false)}
            />
          ) : (
            <Pengajuan requests={myRequests} onApply={() => setApplying(true)} />
          ))}
      </div>

      <nav aria-label="Navigasi karyawan" className="grid grid-cols-3 border-t border-border bg-bg pb-[env(safe-area-inset-bottom)]">
        {nav.map((n) => {
          const active = tab === n.id;
          return (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                setTab(n.id);
                setApplying(false);
              }}
              aria-current={active ? "page" : undefined}
              className={cn("flex min-h-14 flex-col items-center justify-center gap-1 text-[11px]", active ? "font-bold text-teng-navy" : "font-medium text-fg-muted")}
            >
              <n.icon className="size-[22px]" aria-hidden />
              {n.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

// ------------------------------- Beranda -------------------------------

function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

function Beranda({
  state,
  dispatch,
  onApply,
  onAllRequests,
}: {
  state: AbsensiState;
  dispatch: (a: AbsensiAction) => void;
  onApply: () => void;
  onAllRequests: () => void;
}) {
  const now = useNow();
  const t = dayKey(now);
  const me = state.employees.find((e) => e.id === state.meId)!;
  const loc = state.locations.find((l) => l.id === me.locationId)!;
  const day = findDay(state.days, me.id, t);
  const [method, setMethod] = useState<"selfie" | "qr">("selfie");
  const [punching, setPunching] = useState<"in" | "out" | null>(null);
  const [gps, setGps] = useState<number | null>(null);

  useEffect(() => {
    const id = setTimeout(() => setGps(18 + Math.round(Math.random() * 50)), 900);
    return () => clearTimeout(id);
  }, []);

  const blockedStatus = day && !day.inAt && day.status !== "absent" ? day.status : null; // leave/sick/visit today
  const next: "in" | "out" | "done" | "blocked" = blockedStatus ? "blocked" : !day?.inAt ? "in" : !day.outAt ? "out" : "done";
  const recent = state.requests.filter((r) => r.employeeId === me.id).slice(0, 3);

  return (
    <div className="space-y-4">
      <section className="rounded-teng bg-teng-navy p-5 text-white">
        <p className="text-sm text-white">{greeting(now)},</p>
        <p className="text-lg font-semibold">{me.name.split(" ")[0]}</p>
        <p className="mt-4 font-mono text-3xl font-bold tabular-nums" aria-live="off">
          {clockFmt.format(now).replace(/\./g, ":")} <span className="text-base font-semibold text-white">WIB</span>
        </p>
        <p className="mt-1 text-sm text-white">{longDate.format(now)}</p>
        <div className="mt-4 flex flex-col gap-1.5 text-sm">
          <span className="inline-flex items-center gap-2">
            <Clock className="size-4" aria-hidden /> Shift {SHIFT.name} · {next === "out" ? `selesai ${SHIFT.end.replace(":", ".")}` : `mulai ${SHIFT.start.replace(":", ".")}`}
          </span>
          <span className="inline-flex items-center gap-2" aria-live="polite">
            <MapPin className="size-4" aria-hidden />
            {gps === null ? (
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="size-3.5 animate-spin" aria-hidden /> Mencari lokasi…
              </span>
            ) : (
              <>
                Lokasi siap · {loc.name} ({gps} m)
              </>
            )}
          </span>
        </div>
      </section>

      {next === "in" || next === "out" ? (
        <TCard className="space-y-4 p-4">
          <div role="radiogroup" aria-label="Metode absen" className="grid grid-cols-2 gap-2">
            {(
              [
                ["selfie", "Selfie + GPS", ScanFace],
                ["qr", "Scan QR kantor", QrCode],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={method === id}
                onClick={() => setMethod(id)}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-teng border px-3 py-2.5 text-sm font-semibold",
                  method === id ? "border-teng-navy bg-teng-soft text-teng-navy" : "border-border text-fg-muted hover:bg-surface",
                )}
              >
                <Icon className="size-4" aria-hidden /> {label}
              </button>
            ))}
          </div>
          <TButton block className="min-h-12 text-base" disabled={gps === null} onClick={() => setPunching(next)}>
            {method === "selfie" ? <Camera className="size-5" aria-hidden /> : <QrCode className="size-5" aria-hidden />}
            {next === "in" ? "Absen masuk" : "Absen pulang"}
          </TButton>
          {next === "out" && <p className="text-center text-xs text-fg-muted">Sudah masuk pukul {hm(day?.inAt)}. Jangan lupa absen pulang.</p>}
        </TCard>
      ) : next === "done" ? (
        <TCard className="flex items-start gap-3 p-4">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
          <p className="text-sm">Absensi pada jadwal ini sudah lengkap. Lihat rinciannya di Riwayat.</p>
        </TCard>
      ) : (
        <TCard className="flex items-start gap-3 p-4">
          <FileText className="mt-0.5 size-5 shrink-0 text-teng-navy" aria-hidden />
          <p className="text-sm">Hari ini tercatat {blockedStatus === "sick" ? "sakit" : blockedStatus === "visit" ? "visit" : "izin/cuti"}. Absen tidak diperlukan.</p>
        </TCard>
      )}

      <TCard className="p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Status hari ini</h2>
          <DayChip status={day?.status ?? null} />
        </div>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
          <div>
            <dt className="text-xs text-fg-muted">Masuk</dt>
            <dd className="font-semibold tabular-nums">{hm(day?.inAt)}</dd>
          </div>
          <div>
            <dt className="text-xs text-fg-muted">Pulang</dt>
            <dd className="font-semibold tabular-nums">{hm(day?.outAt)}</dd>
          </div>
          <div>
            <dt className="text-xs text-fg-muted">Metode</dt>
            <dd className="font-semibold">{day?.method ? methodLabel[day.method] : "–"}</dd>
          </div>
        </dl>
        {day?.lateMin ? <p className="mt-3 text-xs font-medium text-warning">Terlambat {day.lateMin} menit (toleransi {SHIFT.toleranceMin} menit).</p> : null}
      </TCard>

      <TCard className="p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Pengajuan terakhir</h2>
          <button type="button" onClick={onAllRequests} className="text-sm font-semibold text-teng-navy hover:underline max-sm:min-h-11">
            Lihat semua
          </button>
        </div>
        {recent.length === 0 ? (
          <p className="mt-3 text-sm text-fg-muted">Belum ada pengajuan.</p>
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {recent.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                <span>
                  <span className="font-semibold">{requestTypeLabel[r.type]}</span> <span className="text-fg-muted">· {rangeLabel(r)}</span>
                </span>
                <RequestChip status={r.status} />
              </li>
            ))}
          </ul>
        )}
        <TButton variant="outline" block className="mt-3" onClick={onApply}>
          <Plus className="size-4" aria-hidden /> Ajukan izin
        </TButton>
      </TCard>

      <PunchFlow
        open={punching !== null}
        kind={punching ?? "in"}
        method={method}
        locationName={loc.name}
        distance={gps ?? 0}
        onClose={() => setPunching(null)}
        onSubmit={() => {
          if (!punching) return;
          dispatch({ type: "punch", kind: punching, method, at: new Date().toISOString(), distance: gps ?? 0 });
          setPunching(null);
        }}
      />
    </div>
  );
}

function PunchFlow({
  open,
  kind,
  method,
  locationName,
  distance,
  onClose,
  onSubmit,
}: {
  open: boolean;
  kind: "in" | "out";
  method: "selfie" | "qr";
  locationName: string;
  distance: number;
  onClose: () => void;
  onSubmit: () => void;
}) {
  const [step, setStep] = useState<"capture" | "checking" | "ok">("capture");
  const toast = useToast();

  useEffect(() => {
    if (step !== "checking") return;
    const id = setTimeout(() => setStep("ok"), 1300);
    return () => clearTimeout(id);
  }, [step]);

  const close = () => {
    setStep("capture");
    onClose();
  };
  const title = `${kind === "in" ? "Absen masuk" : "Absen pulang"} · ${method === "selfie" ? "Selfie + GPS" : "QR + GPS"}`;

  return (
    <Modal open={open} onClose={close} title={title}>
      {step === "capture" && (
        <div className="space-y-4">
          <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-teng bg-teng-dark text-teng-line">
            {method === "selfie" ? (
              <>
                <div className="absolute inset-x-[22%] inset-y-[12%] rounded-[50%] border-2 border-dashed border-teng-line/70" aria-hidden />
                <ScanFace className="size-16" aria-hidden />
              </>
            ) : (
              <>
                <div className="absolute inset-[20%] rounded-teng border-2 border-highlight" aria-hidden />
                <QrCode className="size-16" aria-hidden />
              </>
            )}
            <span className="absolute bottom-2 left-2 rounded-teng bg-black/40 px-2 py-0.5 text-[11px] text-white">Simulasi kamera</span>
          </div>
          <p className="text-sm text-fg-muted">
            {method === "selfie"
              ? "Di aplikasi asli, foto diambil dari kamera depan lalu dicocokkan dengan tiga foto acuan wajah Anda."
              : "Di aplikasi asli, kamera membaca QR dinamis yang ditampilkan di kantor."}{" "}
            Demo ini tidak mengakses kamera atau GPS Anda.
          </p>
          <TButton block onClick={() => setStep("checking")}>
            {method === "selfie" ? <Camera className="size-4" aria-hidden /> : <QrCode className="size-4" aria-hidden />}
            {method === "selfie" ? "Ambil foto" : "Simulasikan scan QR"}
          </TButton>
        </div>
      )}
      {step === "checking" && (
        <div className="flex flex-col items-center gap-3 py-8 text-center" role="status">
          <Loader2 className="size-8 animate-spin text-teng-navy" aria-hidden />
          <p className="text-sm font-semibold">{method === "selfie" ? "Mencocokkan wajah dan lokasi…" : "Memeriksa QR dan lokasi…"}</p>
        </div>
      )}
      {step === "ok" && (
        <div className="space-y-4">
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-success" aria-hidden />
              {method === "selfie" ? "Wajah cocok dengan data terdaftar" : "QR kantor valid"}
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-success" aria-hidden />
              Dalam radius {locationName} ({distance} m)
            </li>
          </ul>
          <TButton
            block
            onClick={() => {
              onSubmit();
              setStep("capture");
              toast(kind === "in" ? "Absen masuk tercatat" : "Absen pulang tercatat");
            }}
          >
            Kirim absen
          </TButton>
        </div>
      )}
    </Modal>
  );
}

// ------------------------------- Riwayat -------------------------------

const monthFmt = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
const weekdays = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function Riwayat({ state, dispatch }: { state: AbsensiState; dispatch: (a: AbsensiAction) => void }) {
  const t = today();
  const [month, setMonth] = useState(t.slice(0, 7)); // YYYY-MM
  const [selected, setSelected] = useState<string>(t);
  const [correcting, setCorrecting] = useState<"in" | "out" | null>(null);
  const [errors, setErrors] = useState<{ time?: string; reason?: string }>({});
  const toast = useToast();
  const me = state.meId;

  const cells = useMemo(() => {
    const first = `${month}-01`;
    const lead = (d(first).getUTCDay() + 6) % 7; // Monday first
    const days: (string | null)[] = Array.from({ length: lead }, () => null);
    for (let dt = first; dt.startsWith(month); dt = shiftDate(dt, 1)) days.push(dt);
    return days;
  }, [month]);

  const thisMonth = t.slice(0, 7);
  const prevMonth = shiftDate(`${month}-01`, -1).slice(0, 7);
  const nextMonth = shiftDate(`${month}-28`, 7).slice(0, 7);
  const minMonth = shiftDate(t, -60).slice(0, 7);

  const day = findDay(state.days, me, selected);
  const pendingCorrection = state.requests.find((r) => r.employeeId === me && r.type === "correction" && r.from === selected && r.status === "pending");
  const sunday = isSunday(selected);
  const future = selected > t;

  function submitCorrection(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const time = String(fd.get("time") ?? "");
    const reason = String(fd.get("reason") ?? "").trim();
    const err = {
      time: /^\d{2}:\d{2}$/.test(time) ? undefined : "Isi jam sebenarnya.",
      reason: reason.length < 5 ? "Tulis alasan minimal 5 karakter." : undefined,
    };
    setErrors(err);
    if (err.time || err.reason) return;
    dispatch({
      type: "request/create",
      request: {
        id: newId(),
        employeeId: me,
        type: "correction",
        from: selected,
        to: selected,
        reason,
        correction: { field: correcting!, time },
        status: "pending",
        createdAt: new Date().toISOString(),
      },
    });
    setCorrecting(null);
    toast("Koreksi dikirim ke Admin");
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-bold">Riwayat kehadiran</h1>
      <TCard className="p-3">
        <div className="flex items-center justify-between">
          <button type="button" className="rounded-teng p-2 hover:bg-surface disabled:opacity-30" onClick={() => setMonth(prevMonth)} disabled={month <= minMonth} aria-label="Bulan sebelumnya">
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <p className="text-sm font-bold capitalize">{monthFmt.format(d(`${month}-15`))}</p>
          <button type="button" className="rounded-teng p-2 hover:bg-surface disabled:opacity-30" onClick={() => setMonth(nextMonth)} disabled={month >= thisMonth} aria-label="Bulan berikutnya">
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
        <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-fg-muted">
          {weekdays.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1">
          {cells.map((dt, i) =>
            dt ? (
              <button
                key={dt}
                type="button"
                onClick={() => {
                  setSelected(dt);
                  setCorrecting(null);
                  setErrors({});
                }}
                aria-pressed={selected === dt}
                aria-label={`${longDate.format(d(dt))}${findDay(state.days, me, dt) ? ", ada catatan" : ""}`}
                className={cn(
                  "flex aspect-square flex-col items-center justify-center gap-1 rounded-teng text-sm tabular-nums",
                  selected === dt ? "bg-teng-navy font-bold text-white" : dt === t ? "border border-teng-navy font-bold" : "hover:bg-surface",
                  dt > t && "text-fg-muted/60",
                )}
              >
                {Number(dt.slice(8))}
                <span className={cn("size-1.5 rounded-full", isSunday(dt) ? "bg-border" : dayDotClass(findDay(state.days, me, dt)?.status ?? null))} aria-hidden />
              </button>
            ) : (
              <span key={`x${i}`} />
            ),
          )}
        </div>
        <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-fg-muted">
          <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-success" />Hadir</span>
          <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-warning" />Telat</span>
          <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-teng-navy" />Izin/Sakit</span>
          <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-danger" />Alpa</span>
        </p>
      </TCard>

      <TCard className="p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold">{longDate.format(d(selected))}</h2>
          {sunday ? <DayChip status="day_off" /> : day ? <DayChip status={day.status} /> : null}
        </div>
        {sunday ? (
          <p className="mt-3 text-sm text-fg-muted">Hari libur, tidak ada jadwal.</p>
        ) : future ? (
          <p className="mt-3 text-sm text-fg-muted">Tanggal ini belum berjalan.</p>
        ) : !day ? (
          <p className="mt-3 text-sm text-fg-muted">Belum ada catatan absensi untuk tanggal ini. Hari tanpa catatan belum tentu alpa.</p>
        ) : (
          <>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
              <div>
                <dt className="text-xs text-fg-muted">Masuk</dt>
                <dd className="font-semibold tabular-nums">{hm(day.inAt)}</dd>
              </div>
              <div>
                <dt className="text-xs text-fg-muted">Pulang</dt>
                <dd className="font-semibold tabular-nums">{hm(day.outAt)}</dd>
              </div>
              <div>
                <dt className="text-xs text-fg-muted">Durasi</dt>
                <dd className="font-semibold tabular-nums">{duration(day.inAt, day.outAt)}</dd>
              </div>
            </dl>
            {day.note && <p className="mt-2 text-xs text-fg-muted">{day.note}</p>}
          </>
        )}

        {!sunday && !future && selected !== t && (
          <div className="mt-4 border-t border-border pt-3">
            {pendingCorrection ? (
              <p className="text-sm text-warning">
                Koreksi {pendingCorrection.correction?.field === "in" ? "masuk" : "pulang"} ke {pendingCorrection.correction?.time.replace(":", ".")} sedang menunggu Admin.
              </p>
            ) : correcting ? (
              <form onSubmit={submitCorrection} noValidate className="space-y-3">
                <p className="text-sm font-semibold">Koreksi absen {correcting === "in" ? "masuk" : "pulang"}</p>
                <TField label="Jam sebenarnya" htmlFor="corr-time" error={errors.time}>
                  <input id="corr-time" name="time" type="time" required defaultValue={correcting === "in" ? "07:58" : "17:05"} aria-invalid={!!errors.time} className={tInput} />
                </TField>
                <TField label="Alasan" htmlFor="corr-reason" error={errors.reason}>
                  <textarea id="corr-reason" name="reason" required minLength={5} maxLength={300} rows={2} aria-invalid={!!errors.reason} className={tInput} />
                </TField>
                <div className="flex gap-2">
                  <TButton
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setCorrecting(null);
                      setErrors({});
                    }}
                  >
                    Batal
                  </TButton>
                  <TButton type="submit">Kirim koreksi</TButton>
                </div>
              </form>
            ) : (
              (!day?.inAt || !day?.outAt) &&
              (!day || ["present", "late", "absent"].includes(day.status)) && (
                <div className="flex flex-wrap gap-2">
                  {!day?.inAt && (
                    <TButton variant="ghost" onClick={() => setCorrecting("in")}>
                      Ajukan koreksi absen masuk
                    </TButton>
                  )}
                  {day?.inAt && !day.outAt && (
                    <TButton variant="ghost" onClick={() => setCorrecting("out")}>
                      Ajukan koreksi absen pulang
                    </TButton>
                  )}
                </div>
              )
            )}
          </div>
        )}
      </TCard>
    </div>
  );
}

// ------------------------------ Pengajuan ------------------------------

function Pengajuan({ requests, onApply }: { requests: Request[]; onApply: () => void }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold">Pengajuan</h1>
        <TButton onClick={onApply}>
          <Plus className="size-4" aria-hidden /> Ajukan izin
        </TButton>
      </div>
      {requests.length === 0 ? (
        <TCard className="p-6 text-center text-sm text-fg-muted">Belum ada pengajuan. Ajukan izin, sakit, atau cuti bila diperlukan.</TCard>
      ) : (
        <ul className="space-y-3">
          {requests.map((r) => (
            <li key={r.id}>
              <TCard className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{requestTypeLabel[r.type]}</p>
                    <p className="text-xs text-fg-muted">
                      {rangeLabel(r)}
                      {r.correction ? ` · ${r.correction.field === "in" ? "masuk" : "pulang"} ${r.correction.time.replace(":", ".")}` : ""}
                    </p>
                  </div>
                  <RequestChip status={r.status} />
                </div>
                <p className="mt-2 text-sm">{r.reason}</p>
                {r.attachment && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-fg-muted">
                    <FileText className="size-3.5" aria-hidden /> {r.attachment}
                  </p>
                )}
                {r.decisionNote && (
                  <p className="mt-2 rounded-teng bg-surface px-3 py-2 text-xs">
                    <span className="font-semibold">Catatan Admin:</span> {r.decisionNote}
                  </p>
                )}
              </TCard>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ApplyLeave({ meId, dispatch, onDone }: { meId: string; dispatch: (a: AbsensiAction) => void; onDone: () => void }) {
  const t = today();
  const [type, setType] = useState<Exclude<RequestType, "correction">>("permission");
  const [file, setFile] = useState<string>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const toast = useToast();

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const from = String(fd.get("from") ?? "");
    const to = String(fd.get("to") ?? "") || from;
    const reason = String(fd.get("reason") ?? "").trim();
    const err: Record<string, string> = {};
    if (!from) err.from = "Pilih tanggal mulai.";
    if (from && to < from) err.to = "Tanggal selesai tidak boleh sebelum tanggal mulai.";
    if (from && to >= from && datesBetween(from, to).length > 31) err.to = "Rentang maksimal 31 hari.";
    if (reason.length < 5) err.reason = "Tulis alasan minimal 5 karakter.";
    if (type === "sick" && !file) err.file = "Izin sakit wajib melampirkan surat dokter.";
    setErrors(err);
    if (Object.keys(err).length) return;
    dispatch({
      type: "request/create",
      request: { id: newId(), employeeId: meId, type, from, to, reason, attachment: file, status: "pending", createdAt: new Date().toISOString() },
    });
    toast("Pengajuan dikirim ke Admin");
    onDone();
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div>
        <h1 className="text-lg font-bold">Ajukan izin</h1>
        <p className="text-sm text-fg-muted">Diperiksa Admin</p>
      </div>
      <TCard className="space-y-4 p-4">
        <TField label="Jenis" htmlFor="lv-type">
          <select id="lv-type" value={type} onChange={(e) => setType(e.target.value as typeof type)} className={tInput}>
            <option value="permission">Izin</option>
            <option value="sick">Sakit</option>
            <option value="annual">Cuti</option>
          </select>
        </TField>
        <div className="grid grid-cols-2 gap-3">
          <TField label="Dari" htmlFor="lv-from" error={errors.from}>
            <input id="lv-from" name="from" type="date" defaultValue={t} aria-invalid={!!errors.from} className={tInput} />
          </TField>
          <TField label="Sampai (opsional)" htmlFor="lv-to" error={errors.to}>
            <input id="lv-to" name="to" type="date" aria-invalid={!!errors.to} className={tInput} />
          </TField>
        </div>
        <TField label="Alasan" htmlFor="lv-reason" error={errors.reason}>
          <textarea id="lv-reason" name="reason" rows={3} maxLength={500} aria-invalid={!!errors.reason} className={tInput} />
        </TField>
        <TField
          label={type === "sick" ? "Lampiran (wajib untuk izin sakit)" : "Lampiran (opsional)"}
          htmlFor="lv-file"
          error={errors.file}
          hint="JPEG, PNG, WebP, atau PDF. Di demo, file tidak diunggah ke mana pun."
        >
          <label
            htmlFor="lv-file"
            className={cn("flex cursor-pointer items-center gap-2 rounded-teng border border-dashed px-3.5 py-3 text-sm", errors.file ? "border-danger" : "border-border-input hover:bg-surface")}
          >
            <Upload className="size-4 text-teng-navy" aria-hidden />
            {file ? <span className="truncate font-semibold">{file}</span> : <span className="text-fg-muted">Pilih file / dokumen</span>}
          </label>
          <input
            id="lv-file"
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="sr-only"
            onChange={(e) => setFile(e.target.files?.[0]?.name)}
          />
        </TField>
        <p className="text-xs text-fg-muted">Rentang maksimal 31 hari. Tanggal yang sudah ada absen hadir tidak akan ditimpa.</p>
      </TCard>
      <div className="flex gap-2">
        <TButton type="button" variant="outline" onClick={onDone}>
          Batal
        </TButton>
        <TButton type="submit" className="flex-1">
          Kirim pengajuan
        </TButton>
      </div>
    </form>
  );
}
