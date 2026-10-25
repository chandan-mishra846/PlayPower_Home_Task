import { listing as seedListing } from "../data/listing.js";

const fallbackAssets = seedListing.assets;

function hostingYears(createdAt) {
  if (!createdAt) return 0;
  const elapsed = Date.now() - new Date(createdAt).getTime();
  return Math.max(0, Math.floor(elapsed / (365.25 * 24 * 60 * 60 * 1000)));
}

function filePhotoId(src, index, used) {
  const file = String(src).split("?")[0].split("/").pop() || "";
  const stem = file.replace(/\.[^.]+$/, "") || `photo-${index + 1}`;
  let id = stem;
  let suffix = 2;
  while (used.has(id)) {
    id = `${stem}-${suffix}`;
    suffix += 1;
  }
  used.add(id);
  return id;
}

function applyImages(view, images) {
  const used = new Set();
  const photos = images.map((src, index) => ({
    id: filePhotoId(src, index, used),
    src,
    room: "Photos",
    roomIndex: 0,
    photoIndex: index,
    alt: `${view.title} image ${index + 1}`,
  }));
  view.photos = photos;
  view.hero = photos.slice(0, 5).map((photo) => ({
    id: photo.id,
    src: photo.src,
    alt: photo.alt,
    photoIndex: photo.photoIndex,
  }));
  view.rooms = [{ name: "Photos", amenities: "", cover: images[0] }];
  view.sleeping = images[0] ? [{ title: "Bedroom", detail: `${view.capacity?.beds || 1} bed`, image: images[0] }] : [];
}

function emptyBreakdown() {
  return {
    distribution: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0 })),
    categories: [
      { icon: "cleanliness", label: "Cleanliness", score: 0 },
      { icon: "accuracy", label: "Accuracy", score: 0 },
      { icon: "checkin", label: "Check-in", score: 0 },
      { icon: "communication", label: "Communication", score: 0 },
      { icon: "location", label: "Location", score: 0 },
      { icon: "value", label: "Value", score: 0 },
    ],
    tags: [],
  };
}

function simpleView(record, hostUser, reviewCards) {
  const hostName = hostUser?.name || "Host";
  const view = {
    id: record.slug,
    _id: record.id,
    title: record.title,
    propertyType: record.propertyType,
    capacity: {
      guests: record.maxGuests,
      bedrooms: record.bedrooms,
      beds: record.beds,
      bathrooms: record.bathrooms,
    },
    pricing: {
      currency: record.currency || "INR",
      nightlyRate: record.pricePerNight,
      defaultCheckIn: "",
      defaultCheckOut: "",
    },
    rating: 0,
    reviewCount: reviewCards.length,
    guestFavourite: {
      label: "Guest favourite",
      summary: "New listing",
      detail: "Ratings will appear after guests stay here.",
    },
    highlights: [],
    description: record.description,
    previewAmenities: (record.amenities || []).map((label) => ({ icon: "check", label })),
    amenityGroups: record.amenities?.length ? [{ title: "Amenities", items: record.amenities.map((label) => ({ icon: "check", label })) }] : [],
    ratingBreakdown: emptyBreakdown(),
    reviews: reviewCards,
    location: {
      title: record.location,
      note: "Exact location will be provided after booking.",
      highlightTitle: "Neighbourhood highlights",
      highlight: record.description,
    },
    host: {
      id: hostUser?.id || record.host,
      name: hostName,
      avatar: hostUser?.profileImage || seedListing.host.avatar,
      role: "Host",
      years: hostingYears(hostUser?.createdAt),
      reviews: reviewCards.length,
      rating: 0,
      responseRate: "New",
      responseTime: "Response time will appear after the first messages",
      facts: [],
      cohosts: [],
    },
    policies: {
      cancellation: {
        title: "Cancellation policy",
        lines: ["Free cancellation before check-in.", "Cancel before the check-in date for a full release of this unpaid reservation."],
      },
      rules: {
        title: "House rules",
        lines: ["Check-in after 2:00 pm", "Checkout before 11:00 am", `${record.maxGuests} guests maximum`],
      },
      safety: {
        title: "Safety & property",
        lines: ["Review the listing description before you book."],
      },
    },
    nearby: [],
    assets: fallbackAssets,
    status: record.status,
    latitude: record.latitude ?? null,
    longitude: record.longitude ?? null,
  };
  applyImages(view, record.images?.length ? record.images : [fallbackAssets.searchHouse]);
  if (reviewCards.length) {
    const average = reviewCards.reduce((sum, review) => sum + review.rating, 0) / reviewCards.length;
    view.rating = Math.round(average * 100) / 100;
    view.host.rating = view.rating;
    view.host.reviews = reviewCards.length;
    view.ratingBreakdown.distribution = view.ratingBreakdown.distribution.map((row) => ({
      ...row,
      count: reviewCards.filter((review) => review.rating === row.stars).length,
    }));
  }
  return view;
}

function labelsMatch(current, next) {
  return current.length === next.length && current.every((label, index) => label === next[index]);
}

export function presentListing(record, hostUser, reviewCards = []) {
  if (!record.presentation?.photos) return simpleView(record, hostUser, reviewCards);

  const view = structuredClone(record.presentation);
  view.id = record.slug;
  view._id = record.id;
  view.status = record.status;
  view.title = record.title;
  view.description = record.description;
  view.propertyType = record.propertyType;
  view.capacity = {
    guests: record.maxGuests,
    bedrooms: record.bedrooms,
    beds: record.beds,
    bathrooms: record.bathrooms,
  };
  view.pricing = {
    ...view.pricing,
    nightlyRate: record.pricePerNight,
    currency: record.currency || view.pricing?.currency || "INR",
  };
  view.location = {
    ...view.location,
    title: record.location || view.location?.title,
  };
  view.host = {
    ...view.host,
    id: hostUser?.id || record.host,
  };
  view.latitude = record.latitude ?? null;
  view.longitude = record.longitude ?? null;

  const originalLabels = (view.previewAmenities || []).map((item) => item.label);
  if (!labelsMatch(originalLabels, record.amenities || [])) {
    view.previewAmenities = (record.amenities || []).map((label) => ({ icon: "check", label }));
  }
  const originalImages = (view.hero || []).map((photo) => photo.src);
  const nextImages = record.images || [];
  if (!labelsMatch(originalImages, nextImages) && nextImages.length) applyImages(view, nextImages);
  ensurePhotoIds(view);
  return view;
}

function ensurePhotoIds(view) {
  if (!Array.isArray(view.photos)) return;
  const used = new Set(view.photos.map((photo) => photo.id).filter(Boolean));
  view.photos = view.photos.map((photo, index) => (
    photo.id ? photo : { ...photo, id: filePhotoId(photo.src, index, used) }
  ));
  if (!Array.isArray(view.hero)) return;
  view.hero = view.hero.map((item) => {
    const match = view.photos.find((photo) => photo.src === item.src);
    return match?.id ? { ...item, id: match.id } : item;
  });
}
