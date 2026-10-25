import { useLocation, useNavigate } from "react-router-dom";
import { galleryPhotoId } from "../lib/photos.js";
import {
  homeUrl,
  lightboxUrl,
  parseGalleryPath,
  photoIndexForId,
  startIndexFromSearch,
  tourUrl,
} from "../lib/galleryPath.js";

/**
 * One gallery state for the listing page, photo tour, and lightbox.
 * The tour and lightbox stay overlays. The URL is what opens and closes them,
 * so browser back and forward follow the same path as the close buttons.
 */
export function useGalleryRoute(listing) {
  const location = useLocation();
  const navigate = useNavigate();
  const photos = listing.photos || [];
  const { listingId, photoId, tourOpen } = parseGalleryPath(location.pathname);
  const startIndex = startIndexFromSearch(location.search, photos.length);
  const lightIndex = photoIndexForId(photos, photoId);

  function openTour(index = 0) {
    const safe = Number.isInteger(index) && index >= 0 && index < photos.length ? index : 0;
    navigate(tourUrl(listingId, location.search, safe), { state: { gallery: "tour" } });
  }

  function openPhoto(index) {
    const photo = photos[index];
    if (!photo) return;
    navigate(lightboxUrl(listingId, location.search, galleryPhotoId(photo, index), startIndex), {
      state: { gallery: "lightbox" },
    });
  }

  function showPhoto(index) {
    const photo = photos[index];
    if (!photo) return;
    navigate(lightboxUrl(listingId, location.search, galleryPhotoId(photo, index), startIndex), {
      replace: true,
      state: location.state?.gallery ? location.state : { gallery: "lightbox" },
    });
  }

  function closeLightbox() {
    if (location.state?.gallery === "lightbox") {
      navigate(-1);
      return;
    }
    navigate(tourUrl(listingId, location.search, lightIndex ?? startIndex), { replace: true });
  }

  function closeTour() {
    if (location.state?.gallery === "tour") {
      navigate(-1);
      return;
    }
    navigate(homeUrl(listingId, location.search), { replace: true });
  }

  return { tourOpen, startIndex, lightIndex, openTour, openPhoto, showPhoto, closeLightbox, closeTour };
}
