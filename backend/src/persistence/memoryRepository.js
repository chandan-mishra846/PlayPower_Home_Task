import { createId } from "../utils/ids.js";
import { rangesOverlap } from "../utils/dates.js";
import { matchesBooking, sortBookings } from "../utils/bookingQuery.js";
import { startOfTodayUtc } from "../utils/dates.js";

function clone(value) {
  return structuredClone(value);
}

function copyUser(user, { withPassword = false } = {}) {
  const copy = clone(user);
  if (!withPassword) delete copy.password;
  return copy;
}

function copyListing(listing, { full = false } = {}) {
  const copy = clone(listing);
  if (!full && copy.presentation) {
    copy.presentation = {
      rating: copy.presentation.rating,
      reviewCount: copy.presentation.reviewCount,
    };
  }
  return copy;
}

function duplicate(message) {
  const error = new Error(message);
  error.code = 11000;
  return error;
}

export function createMemoryRepository() {
  const state = { users: [], listings: [], bookings: [], reviews: [] };

  const users = {
    async create(data) {
      if (state.users.some((user) => user.email === data.email)) throw duplicate("Duplicate email");
      const now = new Date();
      const user = { id: createId(), ...clone(data), createdAt: now, updatedAt: now };
      state.users.push(user);
      return copyUser(user);
    },
    async findByEmail(email, options = {}) {
      const user = state.users.find((item) => item.email === email);
      return user ? copyUser(user, options) : null;
    },
    async findById(id, options = {}) {
      const user = state.users.find((item) => item.id === String(id));
      return user ? copyUser(user, options) : null;
    },
    async findManyByIds(ids) {
      const wanted = new Set(ids.map(String));
      return state.users.filter((user) => wanted.has(user.id)).map((user) => copyUser(user));
    },
    async update(id, patch) {
      const user = state.users.find((item) => item.id === String(id));
      if (!user) return null;
      if (patch.email && state.users.some((item) => item.email === patch.email && item.id !== user.id)) {
        throw duplicate("Duplicate email");
      }
      Object.assign(user, clone(patch), { updatedAt: new Date() });
      return copyUser(user);
    },
  };

  const listings = {
    async create(data) {
      if (state.listings.some((listing) => listing.slug === data.slug)) throw duplicate("Duplicate listing");
      const now = new Date();
      const listing = { id: createId(), ...clone(data), createdAt: now, updatedAt: now };
      state.listings.push(listing);
      return copyListing(listing, { full: true });
    },
    async findBySlug(slug) {
      const listing = state.listings.find((item) => item.slug === slug);
      return listing ? copyListing(listing, { full: true }) : null;
    },
    async findById(id) {
      const listing = state.listings.find((item) => item.id === String(id));
      return listing ? copyListing(listing, { full: true }) : null;
    },
    async findByIdentifier(id) {
      const listing = state.listings.find((item) => item.slug === id || item.id === String(id));
      return listing ? copyListing(listing, { full: true }) : null;
    },
    async findManyByIds(ids) {
      const wanted = new Set(ids.map(String));
      return state.listings.filter((listing) => wanted.has(listing.id)).map((listing) => copyListing(listing));
    },
    async search({ host = "", status = "", city = "", country = "", q = "", skip = 0, limit = 10 }) {
      const query = q.toLowerCase();
      const rows = state.listings.filter((listing) => {
        if (host && listing.host !== String(host)) return false;
        if (status && listing.status !== status) return false;
        if (city && listing.city.toLowerCase() !== city.toLowerCase()) return false;
        if (country && listing.country.toLowerCase() !== country.toLowerCase()) return false;
        if (!query) return true;
        const haystack = `${listing.title} ${listing.city} ${listing.country} ${listing.location}`.toLowerCase();
        return haystack.includes(query);
      }).sort((left, right) => {
        const delta = new Date(right.createdAt) - new Date(left.createdAt);
        return delta || left.id.localeCompare(right.id);
      });
      return {
        items: rows.slice(skip, skip + limit).map((listing) => copyListing(listing)),
        totalItems: rows.length,
      };
    },
    async update(id, patch) {
      const listing = state.listings.find((item) => item.id === String(id));
      if (!listing) return null;
      Object.assign(listing, clone(patch), { updatedAt: new Date() });
      return copyListing(listing, { full: true });
    },
  };

  const bookings = {
    async create(data) {
      const now = new Date();
      const booking = { id: createId(), ...clone(data), createdAt: now, updatedAt: now };
      state.bookings.push(booking);
      return clone(booking);
    },
    async findById(id) {
      const booking = state.bookings.find((item) => item.id === String(id));
      return booking ? clone(booking) : null;
    },
    async findBlocking(listingId, checkIn, checkOut) {
      return state.bookings
        .filter((booking) => booking.listing === String(listingId) && (booking.status === "pending" || booking.status === "confirmed") && rangesOverlap(booking.checkIn, booking.checkOut, checkIn, checkOut))
        .map(clone);
    },
    async findActiveRanges(listingId) {
      return state.bookings
        .filter((booking) => booking.listing === String(listingId) && (booking.status === "pending" || booking.status === "confirmed"))
        .map((booking) => ({ checkIn: booking.checkIn, checkOut: booking.checkOut }));
    },
    async search(query) {
      const today = startOfTodayUtc();
      const rows = sortBookings(state.bookings.filter((booking) => matchesBooking(booking, query, today)), query.sort || "-createdAt");
      return {
        items: rows.slice(query.skip, query.skip + query.limit).map(clone),
        totalItems: rows.length,
      };
    },
    async update(id, patch) {
      const booking = state.bookings.find((item) => item.id === String(id));
      if (!booking) return null;
      Object.assign(booking, clone(patch), { updatedAt: new Date() });
      return clone(booking);
    },
  };

  const reviews = {
    async create(data) {
      if (state.reviews.some((review) => review.booking === data.booking)) throw duplicate("Duplicate review");
      const now = new Date();
      const review = { id: createId(), ...clone(data), createdAt: now, updatedAt: now };
      state.reviews.push(review);
      return clone(review);
    },
    async findByBooking(bookingId) {
      const review = state.reviews.find((item) => item.booking === String(bookingId));
      return review ? clone(review) : null;
    },
    async findByListing(listingId) {
      return state.reviews
        .filter((review) => review.listing === String(listingId))
        .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
        .map(clone);
    },
    async search({ listing, skip, limit }) {
      const rows = state.reviews
        .filter((review) => review.listing === String(listing))
        .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
      return { items: rows.slice(skip, skip + limit).map(clone), totalItems: rows.length };
    },
  };

  return { mode: "memory", users, listings, bookings, reviews };
}
