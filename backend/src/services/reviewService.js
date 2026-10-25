import { httpError } from "../utils/httpError.js";
import { formatIsoDate, startOfTodayUtc } from "../utils/dates.js";
import { sameId } from "../utils/ids.js";
import { paginationMeta, parsePagination } from "../utils/pagination.js";
import { publicPerson } from "../utils/safeUser.js";

function presentReview(review, user) {
  return {
    id: review.id,
    user: user ? publicPerson(user) : { id: review.user },
    listing: review.listing,
    booking: review.booking,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
    when: formatIsoDate(review.createdAt),
  };
}

export function createReviewService(repository, listings) {
  return {
    async create(userId, input) {
      const booking = await repository.bookings.findById(input.bookingId);
      if (!booking) throw httpError(404, "Booking not found");
      if (!sameId(booking.user, userId)) throw httpError(403, "Only the guest who stayed can review this booking");
      const listing = await listings.requireRecord(input.listingId);
      if (!sameId(listing.id, booking.listing)) throw httpError(400, "That booking is for a different listing");
      if (booking.status === "cancelled") throw httpError(403, "Cancelled stays cannot be reviewed");
      const finished = booking.status === "completed" || new Date(booking.checkOut).getTime() <= startOfTodayUtc().getTime();
      if (!finished) throw httpError(403, "You can review this stay after checkout");
      const existing = await repository.reviews.findByBooking(booking.id);
      if (existing) throw httpError(409, "This stay has already been reviewed");
      try {
        const review = await repository.reviews.create({
          user: userId,
          listing: listing.id,
          booking: booking.id,
          rating: input.rating,
          comment: input.comment,
        });
        const user = await repository.users.findById(userId);
        return presentReview(review, user);
      } catch (error) {
        if (error.code === 11000) throw httpError(409, "This stay has already been reviewed");
        throw error;
      }
    },

    async listForListing(listingId, query) {
      const listing = await listings.requireRecord(listingId);
      if (listing.status === "deleted") throw httpError(404, "Listing not found");
      const page = parsePagination(query);
      const result = await repository.reviews.search({ listing: listing.id, skip: page.skip, limit: page.limit });
      const users = await repository.users.findManyByIds(result.items.map((review) => review.user));
      const byId = new Map(users.map((user) => [user.id, user]));
      return {
        data: result.items.map((review) => presentReview(review, byId.get(review.user))),
        pagination: paginationMeta({ ...page, totalItems: result.totalItems }),
      };
    },
  };
}
