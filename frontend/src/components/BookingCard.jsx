import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icons.jsx";
import { formatInr, formatSlash } from "../lib/format.js";

export function BookingCard({ listing, booking, onReserveScroll, onReserve, reserveState }) {
  const [guestsOpen, setGuestsOpen] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const cardRef = useRef(null);
  const { checkIn, checkOut, nights, total, guestLabel, cancellation, changeGuest, guests } = booking;

  useEffect(() => {
    function onPointer(event) {
      if (!cardRef.current?.contains(event.target)) {
        setGuestsOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);

  return (
    <aside className="booking-column" ref={cardRef}>
      <div className="discount">
        <img src={listing.assets.discount} alt="" />
        <p><strong>Get 10% off your next stay.</strong><button type="button" className="linkish">Terms apply</button></p>
        <button type="button" className="claim" onClick={() => setClaimed(true)}>{claimed ? "Claimed" : "Claim"}</button>
      </div>

      <div className="book-card">
        <p className="price-line">
          {total ? <><strong>{formatInr(total)}</strong> <span>for {nights} night{nights === 1 ? "" : "s"}</span></> : <strong>Add dates for prices</strong>}
        </p>
        <div className={`date-box ${!checkIn ? "needs-dates" : ""}`}>
          <button type="button" onClick={onReserveScroll}>
            <span>CHECK-IN</span>
            <strong>{checkIn ? formatSlash(checkIn) : "Add date"}</strong>
          </button>
          <button type="button" onClick={onReserveScroll}>
            <span>CHECKOUT</span>
            <strong>{checkOut ? formatSlash(checkOut) : "Add date"}</strong>
          </button>
          <button type="button" className="guest-field" aria-expanded={guestsOpen} onClick={() => setGuestsOpen((open) => !open)}>
            <span>GUESTS</span>
            <strong>{guestLabel}</strong>
            <Icon name="chevron" size={16} />
          </button>
          {guestsOpen && (
            <div className="guest-pop" role="dialog" aria-label="Guests">
              <GuestRow label="Adults" hint="Ages 13 or above" value={guests.adults} onChange={(delta) => changeGuest("adults", delta)} disableMinus={guests.adults <= 1} />
              <GuestRow label="Children" hint="Ages 2–12" value={guests.children} onChange={(delta) => changeGuest("children", delta)} disableMinus={guests.children <= 0} />
              <GuestRow label="Infants" hint="Under 2" value={guests.infants} onChange={(delta) => changeGuest("infants", delta)} disableMinus={guests.infants <= 0} />
              <GuestRow label="Pets" hint="Bringing a service animal?" value={guests.pets} onChange={(delta) => changeGuest("pets", delta)} disableMinus={guests.pets <= 0} />
              <p className="guest-cap">This place has a maximum of {listing.capacity.guests} guests, not including infants.</p>
              <button type="button" className="linkish close-guests" onClick={() => setGuestsOpen(false)}>Close</button>
            </div>
          )}
        </div>
        {cancellation && <p className="cancel-note">{cancellation}</p>}
        <button type="button" className="reserve" onClick={onReserve} disabled={reserveState.status === "saving" || reserveState.status === "saved"}>
          {reserveState.status === "saving" ? "Reserving…" : reserveState.status === "saved" ? "Reserved" : "Reserve"}
        </button>
        <p className="charge-note">You won't be charged yet</p>
        {reserveState.error && <p className="auth-error" role="alert">{reserveState.error}</p>}
        {reserveState.result && (
          <div className="inline-note" role="status">
            <p>Reserved for {reserveState.result.nights} nights. Total {formatInr(reserveState.result.totalAmount)}. You won't be charged yet.</p>
            <Link to="/reservations">View current reservations</Link>
          </div>
        )}
      </div>

      <button type="button" className="report" onClick={() => setReportOpen(true)}>
        <Icon name="flag" size={14} /> Report this listing
      </button>

      {reportOpen && (
        <div className="inline-note" role="status">
          <p>Thanks for reporting this listing. We will review it.</p>
          <button type="button" onClick={() => setReportOpen(false)}>Close</button>
        </div>
      )}
    </aside>
  );
}

function GuestRow({ label, hint, value, onChange, disableMinus }) {
  return (
    <div className="guest-row">
      <div>
        <strong>{label}</strong>
        <span>{hint}</span>
      </div>
      <div className="stepper">
        <button type="button" aria-label={`Decrease ${label}`} disabled={disableMinus} onClick={() => onChange(-1)}><Icon name="minus" size={14} /></button>
        <span>{value}</span>
        <button type="button" aria-label={`Increase ${label}`} onClick={() => onChange(1)}><Icon name="plus" size={14} /></button>
      </div>
    </div>
  );
}

export function ShareMenu({ onClose }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="share-menu" role="dialog" aria-label="Share options">
      <button type="button" onClick={copy}>{copied ? "Link copied" : "Copy link"}</button>
      <a href={`mailto:?subject=${encodeURIComponent("Romantic Jacuzzi 1BHK Candolim")}&body=${encodeURIComponent(window.location.href)}`}>Email</a>
      <a href={`https://wa.me/?text=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noreferrer">WhatsApp</a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noreferrer">Facebook</a>
      <button type="button" onClick={onClose}>Close</button>
    </div>
  );
}

export function TitleActions({ saved, onToggleSave }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    function onPointer(event) {
      if (!ref.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);
  return (
    <div className="title-actions" ref={ref}>
      <button type="button" className="text-btn" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <Icon name="share" size={16} /> Share
      </button>
      <button type="button" className={`text-btn ${saved ? "saved" : ""}`} aria-pressed={saved} onClick={onToggleSave}>
        <Icon name="heart" size={16} filled={saved} /> Save
      </button>
      {open && <ShareMenu onClose={() => setOpen(false)} />}
    </div>
  );
}
