import mongoose from "mongoose";
import { LISTING_STATUSES } from "../constants.js";

const listingSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    address: { type: String, default: "" },
    city: { type: String, default: "", index: true },
    country: { type: String, default: "", index: true },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    pricePerNight: { type: Number, required: true, min: 1 },
    currency: { type: String, default: "INR" },
    propertyType: { type: String, required: true },
    bedrooms: { type: Number, required: true, min: 0 },
    beds: { type: Number, required: true, min: 0 },
    bathrooms: { type: Number, required: true, min: 0 },
    maxGuests: { type: Number, required: true, min: 1 },
    amenities: { type: [String], default: [] },
    images: { type: [String], default: [] },
    host: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: LISTING_STATUSES, default: "active", index: true },
    presentation: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

listingSchema.index({ status: 1, city: 1, country: 1 });

export const Listing = mongoose.models.Listing || mongoose.model("Listing", listingSchema);
