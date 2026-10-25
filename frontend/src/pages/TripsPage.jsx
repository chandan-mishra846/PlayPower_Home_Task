import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { SiteHeader } from "../components/SiteHeader.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { request } from "../api/client.js";
import { formatInr, formatMedium } from "../lib/format.js";

const PAGE_SIZE = 10;

function todayKey() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString().slice(0, 10);
}

function bookedOn(value) {
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function TripsPage({ mode }) {
  const current = mode === "current";
  const { user, ready } = useAuth();
  if (!ready) return <main className="status">Loading…</main>;
  if (!user) return <Navigate to={`/login?next=${current ? "/reservations" : "/reservations/history"}`} replace />;

  return (
    <>
      <SiteHeader />
      <main className="trips-page">
        <h1>{current ? "Current reservations" : "Booking history"}</h1>
        <p className="muted help-lead">
          {current
            ? "Stays you have reserved that have not finished."
            : "Completed and cancelled stays stay here after the trip."}
        </p>
        <nav className="trip-switch" aria-label="Reservation sections">
          <Link to="/reservations" className={current ? "on" : ""}>Current</Link>
          <Link to="/reservations/history" className={current ? "" : "on"}>History</Link>
        </nav>
        {current ? <BookingList category="upcoming" sort="checkIn" allowCancel /> : (
          <>
            <BookingList category="completed" sort="-checkIn" title="Completed" />
            <BookingList category="cancelled" sort="-createdAt" title="Cancelled" />
          </>
        )}
      </main>
    </>
  );
}

function BookingList({ category, sort, title, allowCancel = false }) {
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({ status: "loading", bookings: [], pagination: null, error: "" });
  const [actionError, setActionError] = useState("");
  const [cancelling, setCancelling] = useState("");

  useEffect(() => {
    let active = true;
    setState((current) => ({ ...current, status: "loading", error: "" }));
    request(`/api/bookings/my?page=${page}&limit=${PAGE_SIZE}&category=${category}&sort=${sort}`)
      .then((body) => {
        if (!active) return;
        setState({ status: "ready", bookings: body.data, pagination: body.pagination, error: "" });
      })
      .catch((err) => {
        if (!active) return;
        setState({ status: "error", bookings: [], pagination: null, error: err.message });
      });
    return () => {
      active = false;
    };
  }, [category, sort, page, reloadKey]);

  async function cancelBooking(id) {
    setCancelling(id);
    setActionError("");
    try {
      await request(`/api/bookings/${id}/cancel`, { method: "PATCH" });
      setReloadKey((value) => value + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setCancelling("");
    }
  }

  return (
    <section className="trip-section">
      {title && <h2>{title}</h2>}
      {state.status === "loading" && <p className="muted">Loading reservations…</p>}
      {state.status === "error" && <p className="auth-error" role="alert">{state.error}</p>}
      {state.status === "ready" && state.bookings.length === 0 && (
        <p className="trip-empty">
          {category === "upcoming" ? "No current reservations yet." : `No ${category} stays yet.`}
          {category === "upcoming" && <> <Link to="/">Find a stay</Link></>}
        </p>
      )}
      {actionError && <p className="auth-error" role="alert">{actionError}</p>}
      <div className="trip-list">
        {state.bookings.map((booking) => (
          <TripCard
            key={booking.id}
            booking={booking}
            allowCancel={allowCancel && booking.checkIn > todayKey()}
            cancelling={cancelling === booking.id}
            onCancel={() => cancelBooking(booking.id)}
          />
        ))}
      </div>
      {state.pagination && state.pagination.totalPages > 1 && (
        <div className="trip-pager">
          <button type="button" onClick={() => setPage((value) => value - 1)} disabled={!state.pagination.hasPreviousPage || state.status === "loading"}>Previous</button>
          <span>Page {state.pagination.page} of {state.pagination.totalPages}</span>
          <button type="button" onClick={() => setPage((value) => value + 1)} disabled={!state.pagination.hasNextPage || state.status === "loading"}>Next</button>
        </div>
      )}
    </section>
  );
}

function TripCard({ booking, allowCancel, cancelling, onCancel }) {
  const image = booking.listing?.images?.[0] || "/media/images/ui/searchbar-house.png";
  const title = booking.listing?.title || "Stay";
  const location = booking.listing?.location || booking.listing?.city || "";
  return (
    <article className="trip-card">
      <Link to={booking.listing?.id ? `/listing/${booking.listing.id}` : "/"} className="trip-photo">
        <img src={image} alt="" />
      </Link>
      <div className="trip-body">
        <p className={`trip-status status-${booking.status}`}>{booking.status}</p>
        <h3><Link to={booking.listing?.id ? `/listing/${booking.listing.id}` : "/"}>{title}</Link></h3>
        {location && <p className="muted">{location}</p>}
        <p>Hosted by {booking.host?.name || "Host"}</p>
        <p>{formatMedium(booking.checkIn)} – {formatMedium(booking.checkOut)}</p>
        <p>{booking.guests} guest{booking.guests === 1 ? "" : "s"} · {booking.nights} night{booking.nights === 1 ? "" : "s"}</p>
        <p><strong>{formatInr(booking.totalAmount)}</strong> · {booking.paymentStatus}</p>
        <p className="muted">Reserved {bookedOn(booking.createdAt)}</p>
        {allowCancel && (
          <button type="button" className="outline-btn trip-cancel" onClick={onCancel} disabled={cancelling}>
            {cancelling ? "Cancelling…" : "Cancel reservation"}
          </button>
        )}
      </div>
    </article>
  );
}
