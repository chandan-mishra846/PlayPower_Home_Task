import { ListingService } from "./services/ListingService.js";
import { MemoryListingRepository } from "./repositories/MemoryListingRepository.js";

const service = new ListingService(new MemoryListingRepository());
const listing = await service.getListing("mirashya-ug10");

const photoCount = listing.photos.length;
if (photoCount !== 43) {
  throw new Error(`Expected 43 photos, received ${photoCount}`);
}
if (listing.hero.length !== 5) {
  throw new Error("Hero grid must contain 5 photos");
}
const photoIds = listing.photos.map((photo) => photo.id);
if (photoIds.some((id) => !id) || new Set(photoIds).size !== photoIds.length) {
  throw new Error("Each gallery photo needs a unique id");
}
if (listing.reviews.length < 6) {
  throw new Error("Expected the written reviews");
}
const nights = 5;
const total = Math.round(listing.pricing.nightlyRate * nights);
if (total !== 28499) {
  throw new Error(`Default stay should total 28499, received ${total}`);
}

try {
  await service.getListing("missing");
  throw new Error("Missing listings should 404");
} catch (error) {
  if (error.status !== 404) throw error;
}

console.log("self-check ok", listing.id, `${photoCount} photos`);
