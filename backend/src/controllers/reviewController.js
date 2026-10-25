import { asyncHandler } from "../utils/asyncHandler.js";
import { httpError } from "../utils/httpError.js";
import { validateReview } from "../validators/review.js";

export function createReviewController(reviews) {
  return {
    create: asyncHandler(async (req, res) => {
      const review = await reviews.create(req.user.id, validateReview(req.body));
      res.status(201).json({ success: true, data: review });
    }),
    list: asyncHandler(async (req, res) => {
      if (!req.query.listingId) throw httpError(400, "listingId is required");
      const result = await reviews.listForListing(String(req.query.listingId), req.query);
      res.json({ success: true, ...result });
    }),
  };
}
