import assert from "node:assert/strict";
import {
  homeUrl,
  lightboxUrl,
  parseGalleryPath,
  photoIndexForId,
  startIndexFromSearch,
  tourUrl,
} from "./galleryPath.js";
import { galleryPhotoId } from "./photos.js";

const photos = [
  { id: "living-room", src: "/media/images/living-room.jpeg" },
  { src: "/media/images/kitchen.jpeg" },
];

assert.equal(galleryPhotoId(photos[0], 0), "living-room");
assert.equal(galleryPhotoId(photos[1], 1), "kitchen");
assert.equal(photoIndexForId(photos, "kitchen"), 1);
assert.equal(photoIndexForId(photos, "missing"), null);

assert.deepEqual(parseGalleryPath("/"), { listingId: null, photoId: null, tourOpen: false });
assert.deepEqual(parseGalleryPath("/photos"), { listingId: null, photoId: null, tourOpen: true });
assert.deepEqual(parseGalleryPath("/photos/kitchen"), { listingId: null, photoId: "kitchen", tourOpen: true });
assert.deepEqual(parseGalleryPath("/listing/mirashya-ug10/photos/living-room"), {
  listingId: "mirashya-ug10",
  photoId: "living-room",
  tourOpen: true,
});
assert.equal(parseGalleryPath("/reservations").tourOpen, false);

assert.equal(startIndexFromSearch("?checkIn=2026-10-18&start=4", 10), 4);
assert.equal(startIndexFromSearch("?start=40", 10), 0);
assert.equal(tourUrl(null, "?checkIn=2026-10-18", 2), "/photos?checkIn=2026-10-18&start=2");
assert.equal(
  lightboxUrl("mirashya-ug10", "?checkIn=2026-10-18&start=2", "kitchen", 2),
  "/listing/mirashya-ug10/photos/kitchen?checkIn=2026-10-18&start=2",
);
assert.equal(homeUrl(null, "?checkIn=2026-10-18&start=2"), "/?checkIn=2026-10-18");
assert.equal(homeUrl("mirashya-ug10", ""), "/listing/mirashya-ug10");

console.log("gallery path check ok");
