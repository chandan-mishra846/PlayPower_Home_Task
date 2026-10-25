import { httpError } from "./httpError.js";

const DATE_KEY = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseStayDate(value, label) {
  if (typeof value !== "string" || !DATE_KEY.test(value)) {
    throw httpError(400, `${label} must be a YYYY-MM-DD date`);
  }
  const [, yearText, monthText, dayText] = value.match(DATE_KEY);
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw httpError(400, `${label} is not a valid calendar date`);
  }
  return date;
}

export function startOfTodayUtc(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function nightsBetween(checkIn, checkOut) {
  return Math.round((checkOut.getTime() - checkIn.getTime()) / 86400000);
}

export function formatIsoDate(value) {
  return new Date(value).toISOString().slice(0, 10);
}

export function rangesOverlap(startA, endA, startB, endB) {
  return new Date(startA).getTime() < new Date(endB).getTime() && new Date(endA).getTime() > new Date(startB).getTime();
}
