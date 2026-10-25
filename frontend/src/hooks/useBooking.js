import { useMemo, useState } from "react";
import { dayBefore, formatDayMonth, nightCount, toKey } from "../lib/format.js";

function utcTodayKey() {
  const now = new Date();
  return toKey(now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate());
}

function openingStay(pricing, requested) {
  const nights = nightCount(pricing.defaultCheckIn, pricing.defaultCheckOut) || 5;
  let checkIn = requested?.checkIn || pricing.defaultCheckIn;
  let checkOut = requested?.checkOut || pricing.defaultCheckOut;
  if (!checkIn || !checkOut || checkIn < utcTodayKey() || checkOut <= checkIn) {
    const start = new Date(`${utcTodayKey()}T00:00:00Z`);
    start.setUTCDate(start.getUTCDate() + 14);
    const end = new Date(start.getTime() + nights * 86400000);
    checkIn = start.toISOString().slice(0, 10);
    checkOut = end.toISOString().slice(0, 10);
  }
  const [year, month] = checkIn.split("-").map(Number);
  return { checkIn, checkOut, year, month };
}

export function useBooking(pricing, maxGuests, requested) {
  const opening = openingStay(pricing, requested);
  const [checkIn, setCheckIn] = useState(opening.checkIn);
  const [checkOut, setCheckOut] = useState(opening.checkOut);
  const requestedGuests = Number(requested?.guests);
  const adults = Number.isInteger(requestedGuests) && requestedGuests >= 1 ? Math.min(requestedGuests, maxGuests) : 2;
  const [guests, setGuests] = useState({ adults, children: 0, infants: 0, pets: 0 });
  const [monthCursor, setMonthCursor] = useState({ year: opening.year, month: opening.month });

  const nights = nightCount(checkIn, checkOut);
  const total = nights ? Math.round(pricing.nightlyRate * nights) : 0;
  const guestCount = guests.adults + guests.children;

  const guestLabel = useMemo(() => {
    const people = `${guestCount} guest${guestCount === 1 ? "" : "s"}`;
    if (!guests.infants && !guests.pets) return people;
    const extra = [];
    if (guests.infants) extra.push(`${guests.infants} infant${guests.infants === 1 ? "" : "s"}`);
    if (guests.pets) extra.push(`${guests.pets} pet${guests.pets === 1 ? "" : "s"}`);
    return `${people}, ${extra.join(", ")}`;
  }, [guestCount, guests.infants, guests.pets]);

  function selectDate(key) {
    if (!checkIn || (checkIn && checkOut)) {
      setCheckIn(key);
      setCheckOut("");
      return;
    }
    if (key <= checkIn) {
      setCheckIn(key);
      setCheckOut("");
      return;
    }
    setCheckOut(key);
  }

  function changeGuest(field, delta) {
    setGuests((current) => {
      const next = { ...current, [field]: current[field] + delta };
      if (next[field] < 0) return current;
      if (field === "adults" && next.adults < 1) return current;
      if (field === "infants" && next.infants > 5) return current;
      if (field === "pets" && next.pets > 5) return current;
      if ((field === "adults" || field === "children") && next.adults + next.children > maxGuests) return current;
      return next;
    });
  }

  const cancellation = checkIn ? `Free cancellation before ${formatDayMonth(dayBefore(checkIn))}` : "";

  return {
    checkIn,
    checkOut,
    guests,
    guestCount,
    guestLabel,
    nights,
    total,
    cancellation,
    monthCursor,
    setMonthCursor,
    selectDate,
    changeGuest,
    clearDates: () => {
      setCheckIn("");
      setCheckOut("");
    },
  };
}
