import { httpError } from "../utils/httpError.js";
import { requireBody, requireText } from "./common.js";

export function validateReview(body) {
  const input = requireBody(body);
  if (typeof input.rating !== "number" || !Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    throw httpError(400, "Rating must be a whole number from 1 to 5");
  }
  return {
    listingId: requireText(input.listingId, "Listing", { min: 1, max: 80 }),
    bookingId: requireText(input.bookingId, "Booking", { min: 1, max: 80 }),
    rating: input.rating,
    comment: requireText(input.comment, "Comment", { min: 2, max: 1000 }),
  };
}
