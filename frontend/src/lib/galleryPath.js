import { galleryPhotoId } from "./photos.js";

export function parseGalleryPath(pathname) {
  const listingMatch = pathname.match(/^\/listing\/([^/]+)/);
  const photoMatch = pathname.match(/\/photos\/([^/]+)\/?$/);
  return {
    listingId: listingMatch ? decodeURIComponent(listingMatch[1]) : null,
    photoId: photoMatch ? decodeURIComponent(photoMatch[1]) : null,
    tourOpen: /\/photos(?:\/|$)/.test(pathname),
  };
}

export function startIndexFromSearch(search, photoCount) {
  const raw = Number(new URLSearchParams(search.startsWith("?") ? search.slice(1) : search).get("start"));
  if (Number.isInteger(raw) && raw >= 0 && raw < photoCount) return raw;
  return 0;
}

export function photoIndexForId(photos, photoId) {
  if (!photoId) return null;
  const found = photos.findIndex((photo, index) => galleryPhotoId(photo, index) === photoId);
  return found >= 0 ? found : null;
}

function withStart(search, index) {
  const params = new URLSearchParams(search);
  params.set("start", String(index));
  return params.toString();
}

export function tourUrl(listingId, search, start) {
  const prefix = listingId ? `/listing/${listingId}` : "";
  return `${prefix}/photos?${withStart(search, start)}`;
}

export function lightboxUrl(listingId, search, photoKey, start) {
  const params = new URLSearchParams(search);
  if (!params.has("start")) params.set("start", String(start));
  const prefix = listingId ? `/listing/${listingId}` : "";
  return `${prefix}/photos/${encodeURIComponent(photoKey)}?${params.toString()}`;
}

export function homeUrl(listingId, search) {
  const params = new URLSearchParams(search);
  params.delete("start");
  const text = params.toString();
  const path = listingId ? `/listing/${listingId}` : "/";
  return text ? `${path}?${text}` : path;
}
