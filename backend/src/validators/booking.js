import { httpError } from "../utils/httpError.js";
import { HOST_STATUS_UPDATES } from "../constants.js";
import { requireBody, requireText } from "./common.js";

export function validateBookingCreate(body) {
  const input = requireBody(body);
  if (typeof input.guests !== "number" || !Number.isInteger(input.guests)) {
    throw httpError(400, "Guests must be a whole number");
  }
  return {
    listingId: requireText(input.listingId, "Listing", { min: 1, max: 80 }),
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    guests: input.guests,
  };
}

export function validateBookingStatus(body) {
  const input = requireBody(body);
  if (!HOST_STATUS_UPDATES.includes(input.status)) {
    throw httpError(400, "Status must be confirmed, cancelled, or completed");
  }
  return { status: input.status };
}
