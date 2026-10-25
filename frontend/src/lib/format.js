const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function toKey(year, month, day) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function parseKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return { year, month, day };
}

export function shiftMonth(year, month, delta) {
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
}

export function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function sundayIndex(year, month) {
  return new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
}

export function nightCount(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const start = Date.parse(`${checkIn}T00:00:00Z`);
  const end = Date.parse(`${checkOut}T00:00:00Z`);
  return Math.max(0, Math.round((end - start) / 86400000));
}

export function dayBefore(key) {
  const previous = new Date(Date.parse(`${key}T00:00:00Z`) - 86400000);
  return toKey(previous.getUTCFullYear(), previous.getUTCMonth() + 1, previous.getUTCDate());
}

export function formatInr(amount) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function formatMedium(key) {
  const { year, month, day } = parseKey(key);
  return `${day} ${MONTHS_SHORT[month - 1]} ${year}`;
}

export function formatMonth(year, month) {
  return `${MONTHS[month - 1]} ${year}`;
}

export function formatSlash(key) {
  const { year, month, day } = parseKey(key);
  return `${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}/${year}`;
}

export function formatDayMonth(key) {
  const { month, day } = parseKey(key);
  return `${day} ${MONTHS[month - 1]}`;
}

export function monthCells(year, month) {
  const leading = sundayIndex(year, month);
  const count = daysInMonth(year, month);
  const cells = Array.from({ length: leading }, () => null);
  for (let day = 1; day <= count; day += 1) cells.push(toKey(year, month, day));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
