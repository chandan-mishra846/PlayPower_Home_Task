import { httpError } from "../utils/httpError.js";
import { formatIsoDate } from "../utils/dates.js";
import { sameId, slugify } from "../utils/ids.js";
import { paginationMeta, parsePagination } from "../utils/pagination.js";
import { presentListing } from "../utils/presentListing.js";
import { summarizeListing } from "../utils/summarize.js";
import { cleanText } from "../utils/text.js";
import { validateListingStatusFilter } from "../validators/listing.js";

function reviewCard(review, user) {
  const name = user?.name || "Guest";
  return {
    name,
    initial: name.slice(0, 1).toUpperCase(),
    color: "#E8D7C3",
    tenure: "Guest",
    when: formatIsoDate(review.createdAt),
    text: review.comment,
    rating: review.rating,
  };
}

export function createCatalogService(repository) {
  return {
    async listPublic(query) {
      const page = parsePagination(query);
      const result = await repository.listings.search({
        status: "active",
        city: cleanText(query.city),
        country: cleanText(query.country),
        q: cleanText(query.q || query.search),
        skip: page.skip,
        limit: page.limit,
      });
      return {
        data: result.items.map(summarizeListing),
        pagination: paginationMeta({ ...page, totalItems: result.totalItems }),
      };
    },

    async listMine(userId, query) {
      const page = parsePagination(query);
      const result = await repository.listings.search({
        host: userId,
        status: validateListingStatusFilter(query.status ? String(query.status) : ""),
        skip: page.skip,
        limit: page.limit,
      });
      return {
        data: result.items.map(summarizeListing),
        pagination: paginationMeta({ ...page, totalItems: result.totalItems }),
      };
    },

    async getPublic(id, viewer) {
      const record = await this.requireRecord(id);
      if (record.status === "deleted") throw httpError(404, "Listing not found");
      if (record.status === "draft" && !sameId(viewer?.id, record.host)) throw httpError(404, "Listing not found");
      const host = await repository.users.findById(record.host);
      const cards = record.presentation?.photos ? [] : await this.reviewCards(record.id);
      const view = presentListing(record, host, cards);
      const ranges = await repository.bookings.findActiveRanges(record.id);
      view.unavailableRanges = ranges.map((range) => ({
        checkIn: formatIsoDate(range.checkIn),
        checkOut: formatIsoDate(range.checkOut),
      }));
      return view;
    },

    async reviewCards(listingId) {
      const reviews = await repository.reviews.findByListing(listingId);
      const users = await repository.users.findManyByIds(reviews.map((review) => review.user));
      const byId = new Map(users.map((user) => [user.id, user]));
      return reviews.map((review) => reviewCard(review, byId.get(review.user)));
    },

    async create(userId, input) {
      const record = await repository.listings.create({
        ...input,
        slug: slugify(input.title),
        host: userId,
        presentation: null,
      });
      const user = await repository.users.findById(userId);
      if (user && user.role !== "host") await repository.users.update(userId, { role: "host" });
      return summarizeListing(record);
    },

    async update(userId, id, patch) {
      const record = await this.requireOwned(userId, id);
      const updated = await repository.listings.update(record.id, patch);
      return summarizeListing(updated);
    },

    async remove(userId, id) {
      const record = await this.requireOwned(userId, id);
      const updated = await repository.listings.update(record.id, { status: "deleted" });
      return { id: updated.slug, _id: updated.id, status: updated.status };
    },

    async requireRecord(id) {
      const record = await repository.listings.findByIdentifier(String(id));
      if (!record) throw httpError(404, "Listing not found");
      return record;
    },

    async requireOwned(userId, id) {
      const record = await this.requireRecord(id);
      if (!sameId(record.host, userId)) throw httpError(403, "You can only change your own listings");
      return record;
    },

    async getBookable(id) {
      const record = await this.requireRecord(id);
      if (record.status !== "active") throw httpError(400, "This listing is not available");
      return record;
    },
  };
}
