import { dayKey } from "@/demos/time";

// Simplified client-side model of Teng! (C:\Projects\absensi-karsa-digital):
// statuses, punch methods, request types and approval rules mirror the real app's enums.

export type DayStatus = "present" | "late" | "absent" | "leave" | "sick" | "visit" | "day_off";
export type PunchMethod = "selfie" | "qr" | "manual";
export type RequestType = "permission" | "sick" | "annual" | "correction";
export type RequestStatus = "pending" | "approved" | "rejected";

export const dayStatusLabel: Record<DayStatus, string> = {
  present: "Hadir",
  late: "Telat",
  absent: "Alpa",
  leave: "Izin/Cuti",
  sick: "Sakit",
  visit: "Visit",
  day_off: "Libur",
};
export const methodLabel: Record<PunchMethod, string> = { selfie: "Selfie + GPS", qr: "QR + GPS", manual: "Koreksi" };
export const requestTypeLabel: Record<RequestType, string> = { permission: "Izin", sick: "Sakit", annual: "Cuti", correction: "Koreksi absen" };
export const requestStatusLabel: Record<RequestStatus, string> = { pending: "Menunggu", approved: "Disetujui", rejected: "Ditolak" };

export type Employee = { id: string; name: string; title: string; division: string; locationId: string };
export type Location = { id: string; name: string; radius: number };

export type Day = {
  employeeId: string;
  date: string; // YYYY-MM-DD (Jakarta)
  status: DayStatus;
  inAt?: string; // ISO
  outAt?: string;
  method?: PunchMethod;
  lateMin?: number;
  distance?: number; // meters from location at check-in
  note?: string;
};

export type Request = {
  id: string;
  employeeId: string;
  type: RequestType;
  from: string; // YYYY-MM-DD
  to: string;
  reason: string;
  attachment?: string; // file name (demo only, nothing uploaded)
  correction?: { field: "in" | "out"; time: string }; // HH:MM
  status: RequestStatus;
  createdAt: string;
  decidedAt?: string;
  decisionNote?: string;
};

export type AbsensiState = {
  meId: string;
  employees: Employee[];
  locations: Location[];
  days: Day[];
  requests: Request[];
};

export type AbsensiAction =
  | { type: "punch"; kind: "in" | "out"; method: "selfie" | "qr"; at: string; distance: number }
  | { type: "request/create"; request: Request }
  | { type: "request/decide"; id: string; status: "approved" | "rejected"; note: string; at: string };

export const STORAGE_KEY = "karsa-demo:absensi:v1";

export const SHIFT = { name: "Pagi", start: "08:00", end: "17:00", toleranceMin: 5 };

// ---------- time helpers (Asia/Jakarta, UTC+7, no DST) ----------

export function jakartaIso(date: string, hhmm: string) {
  return new Date(`${date}T${hhmm}:00+07:00`).toISOString();
}

const hmFmt = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hour12: false });
export function hm(iso?: string) {
  return iso ? hmFmt.format(new Date(iso)).replace(":", ".") : "–";
}

export function minutesLate(date: string, inIso: string) {
  const start = new Date(jakartaIso(date, SHIFT.start)).getTime();
  const diff = Math.floor((new Date(inIso).getTime() - start) / 60000);
  return diff > SHIFT.toleranceMin ? diff : 0;
}

export function duration(inIso?: string, outIso?: string) {
  if (!inIso || !outIso) return "–";
  const m = Math.max(0, Math.round((new Date(outIso).getTime() - new Date(inIso).getTime()) / 60000));
  return `${Math.floor(m / 60)} j ${m % 60} m`;
}

export function shiftDate(date: string, delta: number) {
  const d = new Date(`${date}T12:00:00+07:00`);
  d.setUTCDate(d.getUTCDate() + delta);
  return dayKey(d);
}

export function isSunday(date: string) {
  return new Date(`${date}T12:00:00+07:00`).getUTCDay() === 0;
}

export function datesBetween(from: string, to: string) {
  const out: string[] = [];
  for (let d = from; d <= to && out.length < 62; d = shiftDate(d, 1)) out.push(d);
  return out;
}

export function today() {
  return dayKey(new Date());
}

// ---------- reducer ----------

function upsertDay(days: Day[], day: Day) {
  const i = days.findIndex((d) => d.employeeId === day.employeeId && d.date === day.date);
  if (i === -1) return [...days, day];
  const next = days.slice();
  next[i] = day;
  return next;
}

export function findDay(days: Day[], employeeId: string, date: string) {
  return days.find((d) => d.employeeId === employeeId && d.date === date);
}

export function absensiReducer(s: AbsensiState, a: AbsensiAction): AbsensiState {
  switch (a.type) {
    case "punch": {
      const date = dayKey(a.at);
      const existing = findDay(s.days, s.meId, date);
      if (a.kind === "in") {
        if (existing?.inAt) return s;
        const late = minutesLate(date, a.at);
        return {
          ...s,
          days: upsertDay(s.days, {
            employeeId: s.meId,
            date,
            status: late ? "late" : "present",
            inAt: a.at,
            method: a.method,
            lateMin: late || undefined,
            distance: a.distance,
          }),
        };
      }
      if (!existing?.inAt || existing.outAt) return s;
      return { ...s, days: upsertDay(s.days, { ...existing, outAt: a.at }) };
    }
    case "request/create":
      return { ...s, requests: [a.request, ...s.requests] };
    case "request/decide": {
      const r = s.requests.find((x) => x.id === a.id);
      if (!r || r.status !== "pending") return s;
      const decided: Request = { ...r, status: a.status, decidedAt: a.at, decisionNote: a.note || undefined };
      let days = s.days;
      if (a.status === "approved") {
        if (r.type === "correction" && r.correction) {
          const d = findDay(days, r.employeeId, r.from) ?? { employeeId: r.employeeId, date: r.from, status: "present" as DayStatus };
          const iso = jakartaIso(r.from, r.correction.time);
          const next: Day = r.correction.field === "in" ? { ...d, inAt: iso, method: "manual" } : { ...d, outAt: iso };
          if (next.inAt) {
            const late = minutesLate(r.from, next.inAt);
            next.status = late ? "late" : "present";
            next.lateMin = late || undefined;
          }
          days = upsertDay(days, next);
        } else {
          const status: DayStatus = r.type === "sick" ? "sick" : "leave";
          for (const date of datesBetween(r.from, r.to)) {
            const d = findDay(days, r.employeeId, date);
            // Same rule as Teng!: dates that already have a check-in are not overwritten.
            if (d?.inAt) continue;
            days = upsertDay(days, { employeeId: r.employeeId, date, status, note: r.reason });
          }
        }
      }
      return { ...s, days, requests: s.requests.map((x) => (x.id === r.id ? decided : x)) };
    }
  }
}

// ---------- seed: PT Maju Bersama (fiktif) ----------

const employees: Employee[] = [
  { id: "e1", name: "Rina Wulandari", title: "Staf Administrasi", division: "Operasional", locationId: "l1" },
  { id: "e2", name: "Budi Santoso", title: "Barista", division: "Outlet", locationId: "l2" },
  { id: "e3", name: "Sari Indah", title: "Kasir", division: "Outlet", locationId: "l2" },
  { id: "e4", name: "Agus Pratama", title: "Staf Gudang", division: "Gudang", locationId: "l1" },
  { id: "e5", name: "Dewi Lestari", title: "Staf Keuangan", division: "Keuangan", locationId: "l1" },
  { id: "e6", name: "Fajar Nugroho", title: "Sales Lapangan", division: "Penjualan", locationId: "l1" },
  { id: "e7", name: "Maya Putri", title: "Barista", division: "Outlet", locationId: "l2" },
  { id: "e8", name: "Rizky Ramadhan", title: "Kurir", division: "Gudang", locationId: "l1" },
  { id: "e9", name: "Lina Marlina", title: "Supervisor Outlet", division: "Outlet", locationId: "l2" },
];

const locations: Location[] = [
  { id: "l1", name: "Kantor Pusat Bandung", radius: 100 },
  { id: "l2", name: "Outlet Dago", radius: 75 },
];

/** Deterministic pseudo-random 0..1 from a string. */
function rand(key: string) {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

function hhmm(base: string, offsetMin: number) {
  const [h, m] = base.split(":").map(Number);
  const t = h * 60 + m + offsetMin;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

function presentDay(employeeId: string, date: string, inOffset: number, outOffset: number | null, method: PunchMethod = "selfie"): Day {
  const inAt = jakartaIso(date, hhmm(SHIFT.start, inOffset));
  const late = minutesLate(date, inAt);
  return {
    employeeId,
    date,
    status: late ? "late" : "present",
    inAt,
    outAt: outOffset === null ? undefined : jakartaIso(date, hhmm(SHIFT.end, outOffset)),
    method,
    lateMin: late || undefined,
    distance: 8 + Math.round(rand(employeeId + date + "d") * 70),
  };
}

export function seedAbsensi(): AbsensiState {
  const t = today();
  const nowMs = Date.now();
  const past = (iso: string | undefined) => (iso && new Date(iso).getTime() <= nowMs ? iso : undefined);
  const days: Day[] = [];
  const workday = (back: number) => (isSunday(shiftDate(t, -back)) ? shiftDate(t, -back - 1) : shiftDate(t, -back));
  const sickDate = workday(9);
  const forgotDate = workday(3);

  // History: ~6 weeks for the demo employee (Rina), 7 days for everyone else.
  for (let back = 42; back >= 1; back--) {
    const date = shiftDate(t, -back);
    if (isSunday(date)) continue;
    for (const e of employees) {
      if (e.id !== "e1" && back > 7) continue;
      const r = rand(e.id + date);
      if (e.id === "e1" && date === sickDate) {
        days.push({ employeeId: "e1", date, status: "sick", note: "Demam, surat dokter terlampir" });
      } else if (e.id === "e1" && date === forgotDate) {
        // forgot to check out: a correction is pending below
        days.push({ ...presentDay("e1", date, -4, null), outAt: undefined });
      } else if (r < 0.06) {
        days.push({ employeeId: e.id, date, status: "absent" });
      } else if (r < 0.12) {
        days.push({ employeeId: e.id, date, status: "leave", note: "Keperluan keluarga" });
      } else {
        const inOffset = r < 0.25 ? 6 + Math.round(r * 80) : -15 + Math.round(r * 18);
        days.push(presentDay(e.id, date, inOffset, Math.round(rand(e.id + date + "o") * 25), r > 0.8 ? "qr" : "selfie"));
      }
    }
  }

  // Today (only events that already happened)
  const todays: (Day | null)[] = [
    null, // e1 Rina: the visitor checks in
    { ...presentDay("e2", t, -8, null) },
    { ...presentDay("e3", t, 21, null) },
    { ...presentDay("e4", t, -2, null, "qr") },
    { employeeId: "e5", date: t, status: "sick", note: "Tipes, rawat jalan" },
    { employeeId: "e6", date: t, status: "visit", note: "Kunjungan klien di Cimahi" },
    null, // e7 Maya: belum absen
    { ...presentDay("e8", t, -15, null) },
    { employeeId: "e9", date: t, status: "leave", note: "Cuti tahunan" },
  ];
  for (const d of todays) {
    if (!d) continue;
    if (d.inAt && !past(d.inAt)) continue;
    days.push(d);
  }

  const created = (daysAgo: number, time = "09:10") => jakartaIso(shiftDate(t, -daysAgo), time);
  const requests: Request[] = [
    {
      id: "r1",
      employeeId: "e1",
      type: "correction",
      from: forgotDate,
      to: forgotDate,
      reason: "Lupa absen pulang, baterai ponsel habis.",
      correction: { field: "out", time: "17:10" },
      status: "pending",
      createdAt: created(2, "08:12"),
    },
    {
      id: "r2",
      employeeId: "e2",
      type: "permission",
      from: shiftDate(t, 1),
      to: shiftDate(t, 1),
      reason: "Mengurus perpanjangan SIM.",
      status: "pending",
      createdAt: created(1, "16:40"),
    },
    {
      id: "r3",
      employeeId: "e7",
      type: "sick",
      from: shiftDate(t, -1),
      to: shiftDate(t, -1),
      reason: "Radang tenggorokan.",
      attachment: "surat-dokter-maya.pdf",
      status: "pending",
      createdAt: created(0, "07:02"),
    },
    {
      id: "r4",
      employeeId: "e1",
      type: "sick",
      from: sickDate,
      to: sickDate,
      reason: "Demam.",
      attachment: "surat-dokter.jpg",
      status: "approved",
      createdAt: created(9, "06:30"),
      decidedAt: created(9, "10:05"),
    },
    {
      id: "r5",
      employeeId: "e1",
      type: "permission",
      from: shiftDate(t, -20),
      to: shiftDate(t, -20),
      reason: "Acara keluarga.",
      status: "rejected",
      createdAt: created(22, "19:00"),
      decidedAt: created(21, "09:30"),
      decisionNote: "Bertepatan dengan stock opname. Mohon ajukan tanggal lain.",
    },
    {
      id: "r6",
      employeeId: "e5",
      type: "sick",
      from: t,
      to: shiftDate(t, 1),
      reason: "Tipes, rawat jalan.",
      attachment: "surat-dokter-dewi.pdf",
      status: "approved",
      createdAt: created(0, "06:15"),
      decidedAt: created(0, "07:30"),
    },
  ];

  return { meId: "e1", employees, locations, days, requests };
}
