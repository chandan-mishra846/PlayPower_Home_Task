import mongoose from "mongoose";
import { User } from "../models/User.js";
import { Listing } from "../models/Listing.js";
import { Booking } from "../models/Booking.js";
import { Review } from "../models/Review.js";
import { mongoBookingFilter, mongoSort } from "../utils/bookingQuery.js";
import { startOfTodayUtc } from "../utils/dates.js";
import { escapeRegex } from "../utils/text.js";

const LISTING_LIST_FIELDS = "slug title description location address city country latitude longitude pricePerNight currency propertyType bedrooms beds bathrooms maxGuests amenities images host status createdAt updatedAt presentation.rating presentation.reviewCount";

function mapUser(doc, { withPassword = false } = {}) {
  if (!doc) return null;
  const user = {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    profileImage: doc.profileImage || "",
    phone: doc.phone || "",
    bio: doc.bio || "",
    role: doc.role,
    isVerified: Boolean(doc.isVerified),
    tokenVersion: doc.tokenVersion || 0,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
  if (withPassword) user.password = doc.password;
  return user;
}

function mapListing(doc) {
  if (!doc) return null;
  return {
    id: String(doc._id),
    slug: doc.slug,
    title: doc.title,
    description: doc.description,
    location: doc.location,
    address: doc.address || "",
    city: doc.city || "",
    country: doc.country || "",
    latitude: doc.latitude ?? null,
    longitude: doc.longitude ?? null,
    pricePerNight: doc.pricePerNight,
    currency: doc.currency || "INR",
    propertyType: doc.propertyType,
    bedrooms: doc.bedrooms,
    beds: doc.beds,
    bathrooms: doc.bathrooms,
    maxGuests: doc.maxGuests,
    amenities: doc.amenities || [],
    images: doc.images || [],
    host: doc.host ? String(doc.host) : "",
    status: doc.status,
    presentation: doc.presentation || null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function mapBooking(doc) {
  if (!doc) return null;
  return {
    id: String(doc._id),
    user: String(doc.user),
    listing: String(doc.listing),
    host: String(doc.host),
    checkIn: doc.checkIn,
    checkOut: doc.checkOut,
    guests: doc.guests,
    nights: doc.nights,
    pricePerNight: doc.pricePerNight,
    subtotal: doc.subtotal,
    discount: doc.discount,
    totalAmount: doc.totalAmount,
    currency: doc.currency,
    status: doc.status,
    paymentStatus: doc.paymentStatus,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function mapReview(doc) {
  if (!doc) return null;
  return {
    id: String(doc._id),
    user: String(doc.user),
    listing: String(doc.listing),
    booking: String(doc.booking),
    rating: doc.rating,
    comment: doc.comment,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function usableIds(ids) {
  return ids.map(String).filter((id) => mongoose.isValidObjectId(id));
}

async function ignoreCast(promise) {
  try {
    return await promise;
  } catch (error) {
    if (error?.name === "CastError") return null;
    throw error;
  }
}

export function createMongoRepository() {
  const users = {
    async create(data) {
      const doc = await User.create(data);
      return mapUser(doc);
    },
    async findByEmail(email, { withPassword = false } = {}) {
      const query = User.findOne({ email });
      if (withPassword) query.select("+password");
      return mapUser(await query, { withPassword });
    },
    async findById(id, { withPassword = false } = {}) {
      if (!mongoose.isValidObjectId(id)) return null;
      const query = User.findById(id);
      if (withPassword) query.select("+password");
      return mapUser(await query, { withPassword });
    },
    async findManyByIds(ids) {
      const docs = await User.find({ _id: { $in: usableIds(ids) } });
      return docs.map((doc) => mapUser(doc));
    },
    async update(id, patch) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await ignoreCast(User.findByIdAndUpdate(id, patch, { new: true, runValidators: true }));
      return mapUser(doc);
    },
  };

  const listings = {
    async create(data) {
      const doc = await Listing.create(data);
      return mapListing(doc);
    },
    async findBySlug(slug) {
      return mapListing(await Listing.findOne({ slug }));
    },
    async findById(id) {
      if (!mongoose.isValidObjectId(id)) return null;
      return mapListing(await Listing.findById(id));
    },
    async findByIdentifier(id) {
      const clauses = [{ slug: id }];
      if (mongoose.isValidObjectId(id)) clauses.push({ _id: id });
      return mapListing(await Listing.findOne({ $or: clauses }));
    },
    async findManyByIds(ids) {
      const docs = await Listing.find({ _id: { $in: usableIds(ids) } }).select(LISTING_LIST_FIELDS);
      return docs.map(mapListing);
    },
    async search({ host = "", status = "", city = "", country = "", q = "", skip = 0, limit = 10 }) {
      const filter = {};
      if (host) filter.host = host;
      if (status) filter.status = status;
      if (city) filter.city = new RegExp(`^${escapeRegex(city)}$`, "i");
      if (country) filter.country = new RegExp(`^${escapeRegex(country)}$`, "i");
      if (q) {
        const pattern = new RegExp(escapeRegex(q), "i");
        filter.$or = [{ title: pattern }, { city: pattern }, { country: pattern }, { location: pattern }];
      }
      const [docs, totalItems] = await Promise.all([
        Listing.find(filter).select(LISTING_LIST_FIELDS).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit),
        Listing.countDocuments(filter),
      ]);
      return { items: docs.map(mapListing), totalItems };
    },
    async update(id, patch) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await ignoreCast(Listing.findByIdAndUpdate(id, patch, { new: true, runValidators: true }));
      return mapListing(doc);
    },
  };

  const bookings = {
    async create(data) {
      const doc = await Booking.create(data);
      return mapBooking(doc);
    },
    async findById(id) {
      if (!mongoose.isValidObjectId(id)) return null;
      return mapBooking(await Booking.findById(id));
    },
    async findBlocking(listingId, checkIn, checkOut) {
      const docs = await Booking.find({
        listing: listingId,
        status: { $in: ["pending", "confirmed"] },
        checkIn: { $lt: checkOut },
        checkOut: { $gt: checkIn },
      });
      return docs.map(mapBooking);
    },
    async findActiveRanges(listingId) {
      const docs = await Booking.find({
        listing: listingId,
        status: { $in: ["pending", "confirmed"] },
      }).select("checkIn checkOut");
      return docs.map((doc) => ({ checkIn: doc.checkIn, checkOut: doc.checkOut }));
    },
    async search(query) {
      const filter = mongoBookingFilter(query, startOfTodayUtc());
      const [docs, totalItems] = await Promise.all([
        Booking.find(filter).sort(mongoSort(query.sort || "-createdAt")).skip(query.skip).limit(query.limit),
        Booking.countDocuments(filter),
      ]);
      return { items: docs.map(mapBooking), totalItems };
    },
    async update(id, patch) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await ignoreCast(Booking.findByIdAndUpdate(id, patch, { new: true, runValidators: true }));
      return mapBooking(doc);
    },
  };

  const reviews = {
    async create(data) {
      const doc = await Review.create(data);
      return mapReview(doc);
    },
    async findByBooking(bookingId) {
      if (!mongoose.isValidObjectId(bookingId)) return null;
      return mapReview(await Review.findOne({ booking: bookingId }));
    },
    async findByListing(listingId) {
      if (!mongoose.isValidObjectId(listingId)) return [];
      const docs = await Review.find({ listing: listingId }).sort({ createdAt: -1 });
      return docs.map(mapReview);
    },
    async search({ listing, skip, limit }) {
      const filter = { listing };
      const [docs, totalItems] = await Promise.all([
        Review.find(filter).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit),
        Review.countDocuments(filter),
      ]);
      return { items: docs.map(mapReview), totalItems };
    },
  };

  return { mode: "mongodb", users, listings, bookings, reviews };
}
