import { httpError } from "./httpError.js";
import { BOOKING_CATEGORIES, BOOKING_SORTS, BOOKING_STATUSES } from "../constants.js";

export function parseBookingQuery(query) {
  const status = query.status ? String(query.status) : "";
  const category = query.category ? String(query.category) : "";
  const sort = query.sort ? String(query.sort) : "-createdAt";
  if (status && !BOOKING_STATUSES.includes(status)) {
    throw httpError(400, "Invalid booking status");
  }
  if (category && !BOOKING_CATEGORIES.includes(category)) {
    throw httpError(400, "Invalid booking category");
  }
  if (!BOOKING_SORTS.includes(sort)) {
    throw httpError(400, "Invalid sort. Use createdAt, -createdAt, checkIn, or -checkIn");
  }
  return { status, category, sort };
}

export function matchesBooking(booking, query, today) {
  if (query.user && String(booking.user) !== String(query.user)) return false;
  if (query.host && String(booking.host) !== String(query.host)) return false;
  if (query.listing && String(booking.listing) !== String(query.listing)) return false;
  if (query.status && booking.status !== query.status) return false;
  if (!query.category) return true;

  const checkOut = new Date(booking.checkOut).getTime();
  const todayTime = today.getTime();
  const openStay = booking.status === "pending" || booking.status === "confirmed";

  if (query.category === "upcoming") return openStay && checkOut > todayTime;
  if (query.category === "cancelled") return booking.status === "cancelled";
  if (query.category === "completed") {
    return booking.status === "completed" || (openStay && checkOut <= todayTime);
  }
  return false;
}

export function sortBookings(items, sort) {
  const descending = sort.startsWith("-");
  const field = descending ? sort.slice(1) : sort;
  const direction = descending ? -1 : 1;
  return [...items].sort((left, right) => {
    const leftTime = new Date(left[field]).getTime();
    const rightTime = new Date(right[field]).getTime();
    if (leftTime === rightTime) return String(left.id).localeCompare(String(right.id));
    return leftTime < rightTime ? -direction : direction;
  });
}

export function mongoBookingFilter(query, today) {
  const filter = {};
  if (query.user) filter.user = query.user;
  if (query.host) filter.host = query.host;
  if (query.listing) filter.listing = query.listing;

  if (!query.category) {
    if (query.status) filter.status = query.status;
    return filter;
  }

  const open = ["pending", "confirmed"];
  if (query.category === "cancelled") {
    filter.status = "cancelled";
    if (query.status && query.status !== "cancelled") filter._id = { $exists: false };
    return filter;
  }

  if (query.category === "upcoming") {
    if (query.status && !open.includes(query.status)) {
      filter._id = { $exists: false };
      return filter;
    }
    filter.status = query.status || { $in: open };
    filter.checkOut = { $gt: today };
    return filter;
  }

  if (query.status === "cancelled") {
    filter._id = { $exists: false };
    return filter;
  }
  if (query.status === "completed") {
    filter.status = "completed";
    return filter;
  }
  if (query.status === "pending" || query.status === "confirmed") {
    filter.status = query.status;
    filter.checkOut = { $lte: today };
    return filter;
  }
  filter.$or = [
    { status: "completed" },
    { status: { $in: open }, checkOut: { $lte: today } },
  ];
  return filter;
}

export function mongoSort(sort) {
  const descending = sort.startsWith("-");
  const field = descending ? sort.slice(1) : sort;
  return { [field]: descending ? -1 : 1, _id: 1 };
}
