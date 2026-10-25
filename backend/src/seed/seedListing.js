import { listing as seedListing } from "../data/listing.js";
import { hashPassword } from "../services/passwords.js";

export function structuredFromPresentation(presentation, hostId) {
  const source = structuredClone(presentation);
  const locationTitle = source.location?.title || "";
  const parts = locationTitle.split(",").map((part) => part.trim()).filter(Boolean);
  return {
    slug: source.id,
    title: source.title,
    description: source.description,
    location: locationTitle,
    address: locationTitle,
    city: parts[0] || "",
    country: parts[parts.length - 1] || "",
    latitude: null,
    longitude: null,
    pricePerNight: source.pricing.nightlyRate,
    currency: source.pricing.currency || "INR",
    propertyType: source.propertyType,
    bedrooms: source.capacity.bedrooms,
    beds: source.capacity.beds,
    bathrooms: source.capacity.bathrooms,
    maxGuests: source.capacity.guests,
    amenities: (source.previewAmenities || []).map((item) => item.label),
    images: (source.hero || []).map((photo) => photo.src),
    host: hostId,
    status: "active",
    presentation: source,
  };
}

export async function ensureSeedData(repository) {
  const email = (process.env.SEED_HOST_EMAIL || "mirashya.homes@example.com").trim().toLowerCase();
  let host = await repository.users.findByEmail(email);
  if (!host) {
    const { randomBytes } = await import("crypto");
    const password = process.env.SEED_HOST_PASSWORD?.trim() || randomBytes(24).toString("hex");
    host = await repository.users.create({
      name: seedListing.host.name,
      email,
      password: await hashPassword(password),
      profileImage: seedListing.host.avatar,
      phone: "",
      bio: "Host of Amor De Goa by Mirashya Homes.",
      role: "host",
      isVerified: true,
      tokenVersion: 0,
    });
  }

  const existing = await repository.listings.findBySlug(seedListing.id);
  if (!existing) {
    await repository.listings.create(structuredFromPresentation(seedListing, host.id));
  }
}
