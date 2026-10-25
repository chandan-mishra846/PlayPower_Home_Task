import { httpError } from "../utils/httpError.js";
import { formatIsoDate, nightsBetween, parseStayDate, startOfTodayUtc } from "../utils/dates.js";
import { sameId } from "../utils/ids.js";
import { paginationMeta, parsePagination } from "../utils/pagination.js";
import { parseBookingQuery } from "../utils/bookingQuery.js";
import { publicPerson } from "../utils/safeUser.js";
import { summarizeListing } from "../utils/summarize.js";

const tails = new Map();

function withLock(key, fn) {
  const previous = (tails.get(key) || Promise.resolve()).catch(() => {});
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  const tail = previous.then(() => gate);
  tails.set(key, tail);
  return previous.then(async () => {
    try {
      return await fn();
    } finally {
      release();
      if (tails.get(key) === tail) tails.delete(key);
    }
  });
}

export function createBookingService(repository, listings) {
  async function presentMany(bookings) {
    const listingIds = [...new Set(bookings.map((booking) => booking.listing))];
    const userIds = [...new Set(bookings.flatMap((booking) => [booking.user, booking.host]))];
    const [listingRecords, users] = await Promise.all([
      repository.listings.findManyByIds(listingIds),
      repository.users.findManyByIds(userIds),
    ]);
    const listingMap = new Map(listingRecords.map((listing) => [listing.id, listing]));
    const userMap = new Map(users.map((user) => [user.id, user]));
    return bookings.map((booking) => {
      const listing = listingMap.get(String(booking.listing));
      return {
        id: booking.id,
        user: publicPerson(userMap.get(String(booking.user))),
        listing: listing ? summarizeListing(listing) : { id: booking.listing },
        host: publicPerson(userMap.get(String(booking.host))),
        checkIn: formatIsoDate(booking.checkIn),
        checkOut: formatIsoDate(booking.checkOut),
        guests: booking.guests,
        nights: booking.nights,
        pricePerNight: booking.pricePerNight,
        subtotal: booking.subtotal,
        discount: booking.discount,
        totalAmount: booking.totalAmount,
        currency: booking.currency,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
        createdAt: booking.createdAt,
        updatedAt: booking.updatedAt,
      };
    });
  }

  async function present(booking) {
    const [view] = await presentMany([booking]);
    return view;
  }

  async function list(query) {
    const result = await repository.bookings.search(query);
    return {
      data: await presentMany(result.items),
      pagination: paginationMeta({ page: query.page, limit: query.limit, totalItems: result.totalItems }),
    };
  }

  return {
    async create(userId, input) {
      const listing = await listings.getBookable(input.listingId);
      return withLock(listing.id, async () => {
        if (sameId(listing.host, userId)) throw httpError(403, "You cannot book your own listing");
        const checkIn = parseStayDate(input.checkIn, "Check-in");
        const checkOut = parseStayDate(input.checkOut, "Checkout");
        const today = startOfTodayUtc();
        if (checkIn.getTime() < today.getTime()) throw httpError(400, "Check-in cannot be in the past");
        if (checkOut.getTime() <= checkIn.getTime()) throw httpError(400, "Checkout must be after check-in");
        const nights = nightsBetween(checkIn, checkOut);
        if (nights < 1) throw httpError(400, "A stay must be at least one night");
        if (nights > 365) throw httpError(400, "A stay cannot be longer than 365 nights");
        if (input.guests < 1 || input.guests > listing.maxGuests) {
          throw httpError(400, `Guests must be between 1 and ${listing.maxGuests}`);
        }
        const blocking = await repository.bookings.findBlocking(listing.id, checkIn, checkOut);
        if (blocking.length) throw httpError(409, "Those dates are not available");

        const subtotal = Math.round(listing.pricePerNight * nights);
        const booking = await repository.bookings.create({
          user: userId,
          listing: listing.id,
          host: listing.host,
          checkIn,
          checkOut,
          guests: input.guests,
          nights,
          pricePerNight: listing.pricePerNight,
          subtotal,
          discount: 0,
          totalAmount: subtotal,
          currency: listing.currency || "INR",
          status: "confirmed",
          paymentStatus: "unpaid",
        });
        return present(booking);
      });
    },

    async getById(userId, id) {
      const booking = await repository.bookings.findById(id);
      if (!booking) throw httpError(404, "Booking not found");
      if (!sameId(booking.user, userId) && !sameId(booking.host, userId)) {
        throw httpError(403, "You cannot view this booking");
      }
      return present(booking);
    },

    listMine(userId, query) {
      return list({ user: userId, ...parseBookingQuery(query), ...parsePagination(query) });
    },

    listForHost(hostId, query) {
      return list({ host: hostId, ...parseBookingQuery(query), ...parsePagination(query) });
    },

    async cancel(userId, id) {
      const booking = await repository.bookings.findById(id);
      if (!booking) throw httpError(404, "Booking not found");
      if (!sameId(booking.user, userId)) throw httpError(403, "You can only cancel your own bookings");
      if (booking.status === "cancelled") throw httpError(400, "This booking is already cancelled");
      if (booking.status === "completed") throw httpError(400, "Completed stays cannot be cancelled");
      if (new Date(booking.checkIn).getTime() <= startOfTodayUtc().getTime()) {
        throw httpError(400, "This stay can no longer be cancelled online");
      }
      const updated = await repository.bookings.update(booking.id, {
        status: "cancelled",
        paymentStatus: booking.paymentStatus === "paid" ? "refunded" : booking.paymentStatus,
      });
      return present(updated);
    },

    async updateStatus(hostId, id, status) {
      const booking = await repository.bookings.findById(id);
      if (!booking) throw httpError(404, "Booking not found");
      if (!sameId(booking.host, hostId)) throw httpError(403, "You can only update reservations for your listings");
      if (booking.status === "cancelled") throw httpError(400, "Cancelled bookings cannot be changed");
      if (booking.status === "completed" && status !== "completed") {
        throw httpError(400, "Completed stays cannot be changed");
      }
      const patch = { status };
      if (status === "cancelled") {
        patch.paymentStatus = booking.paymentStatus === "paid" ? "refunded" : booking.paymentStatus;
      }
      const updated = await repository.bookings.update(booking.id, patch);
      return present(updated);
    },
  };
}
