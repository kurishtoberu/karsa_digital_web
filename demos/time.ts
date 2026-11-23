export const TZ = "Asia/Jakarta";

const dateTimeFmt = new Intl.DateTimeFormat("id-ID", {
  timeZone: TZ,
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});
const dayKeyFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
const dayLabelFmt = new Intl.DateTimeFormat("id-ID", { timeZone: TZ, weekday: "short" });

export function formatDateTime(iso: string) {
  return dateTimeFmt.format(new Date(iso));
}

/** YYYY-MM-DD in Jakarta time. */
export function dayKey(d: Date | string) {
  return dayKeyFmt.format(typeof d === "string" ? new Date(d) : d);
}

export function dayLabel(d: Date) {
  return dayLabelFmt.format(d);
}

/** ISO timestamp `days` days ago at a given Jakarta hour (UTC+7, no DST). */
export function daysAgoAt(days: number, hour: number, minute = 0) {
  const now = new Date();
  const jakartaToday = dayKey(now); // YYYY-MM-DD
  const base = new Date(`${jakartaToday}T00:00:00+07:00`);
  base.setUTCDate(base.getUTCDate() - days);
  base.setUTCHours(base.getUTCHours() + hour, minute);
  return base > now ? now.toISOString() : base.toISOString();
}

/** The last n days (oldest first) as Date objects at Jakarta noon. */
export function lastDays(n: number) {
  const today = dayKey(new Date());
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(`${today}T12:00:00+07:00`);
    d.setUTCDate(d.getUTCDate() - (n - 1 - i));
    return d;
  });
}
