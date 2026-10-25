import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { fetchListing } from "../api/listingClient.js";
import { request } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useBooking } from "../hooks/useBooking.js";
import { useGalleryRoute } from "../hooks/useGalleryRoute.js";
import { parseGalleryPath } from "../lib/galleryPath.js";
import { SiteHeader } from "../components/SiteHeader.jsx";
import { StickyNav } from "../components/StickyNav.jsx";
import { PhotoGrid } from "../components/PhotoGrid.jsx";
import { ListingDetails } from "../components/ListingDetails.jsx";
import { TitleActions, BookingCard } from "../components/BookingCard.jsx";
import { HostBlock, LocationBlock, NearbyStays, Reviews, ThingsToKnow } from "../components/ReviewsLocationHost.jsx";
import { AmenitiesModal, Lightbox, Modal, PhotoTour, ReviewsModal } from "../components/Overlays.jsx";

const LISTING_ID = "mirashya-ug10";

export function ListingPage() {
  const location = useLocation();
  const { listingId: routeListingId } = parseGalleryPath(location.pathname);
  const listingId = routeListingId || LISTING_ID;
  const [listing, setListing] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setListing(null);
    setError("");
    fetchListing(listingId).then(setListing).catch((err) => setError(err.message));
  }, [listingId]);

  if (error) {
    return <main className="status"><h1>This listing could not be loaded</h1><p>{error}</p></main>;
  }
  if (!listing) return <main className="status">Loading listing…</main>;
  return <ListingExperience listing={listing} />;
}

function ListingExperience({ listing }) {
  const location = useLocation();
  const navigate = useNavigate();
  const requested = Object.fromEntries(new URLSearchParams(location.search));
  const booking = useBooking(listing.pricing, listing.capacity.guests, requested);
  const gallery = useGalleryRoute(listing);
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [reserveState, setReserveState] = useState({ status: "idle", error: "", result: null });
  const [dialog, setDialog] = useState(null);
  const [nav, setNav] = useState({ visible: false, active: "photos" });

  useEffect(() => {
    const ids = ["photos", "amenities", "reviews", "location"];
    function onScroll() {
      const photos = document.getElementById("photos");
      const visible = photos ? photos.getBoundingClientRect().bottom < 80 : false;
      let active = "photos";
      for (const id of ids) {
        const node = document.getElementById(id);
        if (node && node.getBoundingClientRect().top < 140) active = id;
      }
      setNav({ visible, active });
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function scrollToCalendar() {
    document.getElementById("calendar")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  useEffect(() => {
    setReserveState({ status: "idle", error: "", result: null });
  }, [booking.checkIn, booking.checkOut, booking.guestCount]);

  async function reserve() {
    if (!booking.checkIn || !booking.checkOut) {
      setReserveState({ status: "idle", error: "Add check-in and checkout dates to reserve.", result: null });
      scrollToCalendar();
      return;
    }
    if (!user) {
      const next = `${location.pathname}?checkIn=${booking.checkIn}&checkOut=${booking.checkOut}&guests=${booking.guestCount}`;
      navigate(`/login?next=${encodeURIComponent(next)}`);
      return;
    }
    setReserveState({ status: "saving", error: "", result: null });
    try {
      const body = await request("/api/bookings", {
        method: "POST",
        body: {
          listingId: listing.id,
          checkIn: booking.checkIn,
          checkOut: booking.checkOut,
          guests: booking.guestCount,
        },
      });
      setReserveState({ status: "saved", error: "", result: body.data });
    } catch (err) {
      if (err.status === 401) {
        const next = `${location.pathname}?checkIn=${booking.checkIn}&checkOut=${booking.checkOut}&guests=${booking.guestCount}`;
        navigate(`/login?next=${encodeURIComponent(next)}`);
        return;
      }
      setReserveState({ status: "idle", error: err.message, result: null });
      if (/date|past|check-in|checkout/i.test(err.message)) scrollToCalendar();
    }
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <SiteHeader assets={listing.assets} />
      <StickyNav
        visible={nav.visible && !gallery.tourOpen}
        active={nav.active}
        listing={listing}
        nights={booking.nights}
        total={booking.total}
        onReserve={reserve}
        reserving={reserveState.status === "saving" || reserveState.status === "saved"}
        reserveLabel={reserveState.status === "saving" ? "Reserving…" : reserveState.status === "saved" ? "Reserved" : "Reserve"}
      />
      <main id="main">
        <div className="wrap title-row">
          <h1>{listing.title}</h1>
          <TitleActions saved={saved} onToggleSave={() => setSaved((value) => !value)} />
        </div>
        <div className="wrap">
          <PhotoGrid hero={listing.hero} onOpenTour={gallery.openTour} />
        </div>
        <div className="wrap split">
          <ListingDetails listing={listing} booking={booking} onShowAmenities={() => setDialog("amenities")} />
          <BookingCard listing={listing} booking={booking} onReserveScroll={scrollToCalendar} onReserve={reserve} reserveState={reserveState} />
        </div>
        <div className="wrap wide-sections">
          <Reviews listing={listing} onShowAll={() => setDialog("reviews")} onHow={() => setDialog("how")} />
          <LocationBlock listing={listing} />
          <HostBlock listing={listing} onMessage={() => setDialog("message")} />
          <ThingsToKnow listing={listing} onLearn={(item) => setDialog({ type: "learn", item })} />
          <NearbyStays listing={listing} />
        </div>
      </main>

      {gallery.tourOpen && (
        <PhotoTour
          listing={listing}
          startIndex={gallery.startIndex}
          saved={saved}
          onToggleSave={() => setSaved((value) => !value)}
          onClose={gallery.closeTour}
          onOpenPhoto={gallery.openPhoto}
        />
      )}
      {gallery.lightIndex !== null && (
        <Lightbox listing={listing} index={gallery.lightIndex} onChange={gallery.showPhoto} onClose={gallery.closeLightbox} />
      )}
      {dialog === "amenities" && <AmenitiesModal listing={listing} onClose={() => setDialog(null)} />}
      {dialog === "reviews" && <ReviewsModal listing={listing} onClose={() => setDialog(null)} />}
      {dialog === "how" && (
        <Modal title="How reviews work" onClose={() => setDialog(null)}>
          <p>Reviews come from guests who stayed at this place. A guest favourite is based on ratings, reviews, and reliability.</p>
          <p>Category scores cover cleanliness, accuracy, check-in, communication, location, and value.</p>
        </Modal>
      )}
      {dialog === "message" && (
        <Modal title={`Message ${listing.host.name}`} onClose={() => setDialog(null)}>
          <MessageForm host={listing.host.name} onClose={() => setDialog(null)} />
        </Modal>
      )}
      {dialog?.type === "learn" && (
        <Modal title={dialog.item.title} onClose={() => setDialog(null)}>
          {dialog.item.lines.map((line) => <p key={line}>{line}</p>)}
        </Modal>
      )}
    </>
  );
}

function MessageForm({ host, onClose }) {
  const [sent, setSent] = useState(false);
  if (sent) return <p>Your message to {host} has been noted for this demo.</p>;
  return (
    <form onSubmit={(event) => { event.preventDefault(); setSent(true); }}>
      <label className="stack">
        Message
        <textarea required rows={5} placeholder={`Say hello to ${host}`} />
      </label>
      <div className="modal-actions">
        <button type="submit" className="reserve reserve-small">Send</button>
        <button type="button" className="linkish" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
