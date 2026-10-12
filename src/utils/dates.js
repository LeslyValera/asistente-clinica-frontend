export const LIMA_TIME_ZONE = "America/Lima";

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export function todayInLima() {
  return new Date().toLocaleDateString("en-CA", { timeZone: LIMA_TIME_ZONE });
}

export function todayLocalISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function localDateTimeInputValue() {
  return new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export function subtractDays(iso, days) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d - days)).toISOString().slice(0, 10);
}

export function daysSince(isoDate) {
  if (!isoDate) return null;
  const ms = Date.now() - new Date(isoDate).getTime();
  return Math.max(0, Math.floor(ms / 86400000));
}

export function toDateOnlyISO(raw) {
  if (!raw) return null;
  const text = String(raw);
  if (DATE_ONLY.test(text)) return text;
  const d = new Date(text);
  return isNaN(d)
    ? null
    : d.toLocaleDateString("en-CA", { timeZone: LIMA_TIME_ZONE });
}

export function formatWeekdayDate(raw) {
  const iso = toDateOnlyISO(raw);
  if (!iso) return "—";
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("es-PE", {
    timeZone: "UTC",
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatAppointmentDate(date) {
  if (!date) return "—";
  return new Date(`${date}T12:00:00`).toLocaleDateString("es-PE", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatTime12h(time) {
  if (!time) return "—";
  const [h, m] = time.split(":").map(Number);
  if (isNaN(h)) return time;
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

export function formatArrivalOrder(value) {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d)) return "";
  return d.toLocaleString("es-PE", {
    timeZone: LIMA_TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatShortDate(value, empty = "") {
  if (!value) return empty;
  return new Date(value).toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatSlashDate(iso) {
  return iso ? iso.split("-").reverse().join("/") : "";
}

export function formatDayMonth(iso) {
  return new Date(`${iso.slice(0, 10)}T12:00:00`)
    .toLocaleDateString("es-PE", { day: "numeric", month: "short" })
    .replace(".", "");
}

export function formatDateTimeLabel(value, { withYear = false } = {}) {
  if (!value) return "—";
  const [date, time] = value.split(" ");
  const text = new Date(`${date}T12:00:00`).toLocaleDateString("es-PE", {
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
  });
  return time ? `${text}, ${time}` : text;
}

export function formatDateTime12h(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d)) return "—";
  return d.toLocaleString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

export function formatDateTime24h(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d)) return "—";
  return d.toLocaleString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
}

export function formatDayMonthTime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
