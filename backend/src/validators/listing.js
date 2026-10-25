import { httpError } from "../utils/httpError.js";
import { LISTING_STATUSES } from "../constants.js";
import {
  optionalImages,
  optionalNumber,
  optionalText,
  requireBody,
  requireImages,
  requireNumber,
  requireStringList,
  requireText,
} from "./common.js";

function coordinates(input, { partial }) {
  const latitude = optionalNumber(input.latitude, "Latitude", { min: -90, max: 90 });
  const longitude = optionalNumber(input.longitude, "Longitude", { min: -180, max: 180 });
  if ((latitude === undefined) !== (longitude === undefined) && !(partial && latitude === undefined && longitude === undefined)) {
    if (latitude === undefined || longitude === undefined) {
      throw httpError(400, "Latitude and longitude must be provided together");
    }
  }
  return { latitude, longitude };
}

function placeFields(input, { partial }) {
  const patch = {};
  if (!partial || input.location !== undefined) {
    patch.location = requireText(input.location, "Location", { min: 2, max: 160 });
  }
  if (input.address !== undefined) patch.address = optionalText(input.address, "Address", 200);
  if (input.city !== undefined) patch.city = optionalText(input.city, "City", 80);
  if (input.country !== undefined) patch.country = optionalText(input.country, "Country", 80);
  if (!partial && patch.address === undefined) patch.address = patch.location;
  if (!partial && !patch.city && patch.location) {
    patch.city = patch.location.split(",")[0].trim().slice(0, 80);
  }
  if (!partial && !patch.country && patch.location?.includes(",")) {
    const parts = patch.location.split(",").map((part) => part.trim());
    patch.country = parts[parts.length - 1].slice(0, 80);
  }
  return patch;
}

export function validateListingCreate(body) {
  const input = requireBody(body);
  const place = placeFields(input, { partial: false });
  const coords = coordinates(input, { partial: false });
  return {
    title: requireText(input.title, "Title", { min: 3, max: 140 }),
    description: requireText(input.description, "Description", { min: 10, max: 5000 }),
    ...place,
    address: place.address || place.location,
    city: place.city || "",
    country: place.country || "",
    latitude: coords.latitude ?? null,
    longitude: coords.longitude ?? null,
    pricePerNight: requireNumber(input.pricePerNight, "Price per night", { min: 1, max: 10000000 }),
    currency: input.currency === undefined ? "INR" : requireText(input.currency, "Currency", { min: 3, max: 3 }).toUpperCase(),
    propertyType: requireText(input.propertyType, "Property type", { min: 2, max: 80 }),
    bedrooms: requireNumber(input.bedrooms, "Bedrooms", { min: 0, max: 50, integer: true }),
    beds: requireNumber(input.beds, "Beds", { min: 0, max: 50, integer: true }),
    bathrooms: requireNumber(input.bathrooms, "Bathrooms", { min: 0, max: 50 }),
    maxGuests: requireNumber(input.maxGuests, "Maximum guests", { min: 1, max: 50, integer: true }),
    amenities: input.amenities === undefined ? [] : requireStringList(input.amenities, "Amenities"),
    images: requireImages(input.images),
    status: input.status === undefined ? "active" : listingStatus(input.status, ["active", "draft", "unavailable"]),
  };
}

export function validateListingUpdate(body) {
  const input = requireBody(body);
  const patch = { ...placeFields(input, { partial: true }) };
  const coords = coordinates(input, { partial: true });
  if (coords.latitude !== undefined) {
    patch.latitude = coords.latitude;
    patch.longitude = coords.longitude;
  }
  if (input.title !== undefined) patch.title = requireText(input.title, "Title", { min: 3, max: 140 });
  if (input.description !== undefined) patch.description = requireText(input.description, "Description", { min: 10, max: 5000 });
  if (input.pricePerNight !== undefined) patch.pricePerNight = requireNumber(input.pricePerNight, "Price per night", { min: 1, max: 10000000 });
  if (input.currency !== undefined) patch.currency = requireText(input.currency, "Currency", { min: 3, max: 3 }).toUpperCase();
  if (input.propertyType !== undefined) patch.propertyType = requireText(input.propertyType, "Property type", { min: 2, max: 80 });
  if (input.bedrooms !== undefined) patch.bedrooms = requireNumber(input.bedrooms, "Bedrooms", { min: 0, max: 50, integer: true });
  if (input.beds !== undefined) patch.beds = requireNumber(input.beds, "Beds", { min: 0, max: 50, integer: true });
  if (input.bathrooms !== undefined) patch.bathrooms = requireNumber(input.bathrooms, "Bathrooms", { min: 0, max: 50 });
  if (input.maxGuests !== undefined) patch.maxGuests = requireNumber(input.maxGuests, "Maximum guests", { min: 1, max: 50, integer: true });
  if (input.amenities !== undefined) patch.amenities = requireStringList(input.amenities, "Amenities");
  if (input.images !== undefined) patch.images = optionalImages(input.images);
  if (input.status !== undefined) patch.status = listingStatus(input.status, ["active", "draft", "unavailable"]);
  if (Object.keys(patch).length === 0) throw httpError(400, "No listing changes were provided");
  return patch;
}

function listingStatus(value, allowed) {
  if (!LISTING_STATUSES.includes(value) || !allowed.includes(value)) {
    throw httpError(400, "Invalid listing status");
  }
  return value;
}

export function validateListingStatusFilter(value) {
  if (!value) return "";
  if (!LISTING_STATUSES.includes(value)) throw httpError(400, "Invalid listing status");
  return value;
}
