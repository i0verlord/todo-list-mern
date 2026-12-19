const pad = (value) => String(value).padStart(2, "0");

export function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function startOfWeek(date) {
  const daysSinceMonday = (date.getDay() + 6) % 7;
  return addDays(date, -daysSinceMonday);
}

export function weekDays(weekStart) {
  return Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
}

export function toDateKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseDateKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function weekRangeIso(weekStart) {
  const start = startOfWeek(weekStart);
  return { from: start.toISOString(), to: addDays(start, 7).toISOString() };
}

export function combineDateTime(dateKey, time) {
  const [hours, minutes] = time.split(":").map(Number);
  const date = parseDateKey(dateKey);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

export function formatTime(value) {
  const date = new Date(value);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const shortMonthDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export function formatWeekRange(weekStart) {
  return `${shortMonthDay.format(weekStart)} – ${shortMonthDay.format(addDays(weekStart, 6))}`;
}

export function formatLongDate(value) {
  const date = new Date(value);
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(date);
  const month = new Intl.DateTimeFormat("en-US", { month: "long" }).format(date);
  return `${weekday} ${date.getDate()}, ${month}`;
}

export function isSameDay(a, b) {
  return toDateKey(new Date(a)) === toDateKey(new Date(b));
}

export function browserTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

const weekdayShort = new Intl.DateTimeFormat("en-US", { weekday: "short" });

export function formatWeekdayShort(value) {
  return weekdayShort.format(new Date(value));
}

export function formatDayLabel(value) {
  const date = new Date(value);
  return `${weekdayShort.format(date)} ${date.getDate()}`;
}

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short" });

export function formatDayDate(value) {
  const date = new Date(value);
  return `${weekdayShort.format(date)} ${date.getDate()} ${shortDate.format(date)}`;
}

const monthYear = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });

export function formatMonthYear(value) {
  return monthYear.format(new Date(value));
}

const fullDay = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });

export function formatFullDay(value) {
  return fullDay.format(new Date(value));
}
