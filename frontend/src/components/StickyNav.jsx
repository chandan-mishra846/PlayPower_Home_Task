import { formatInr } from "../lib/format.js";

const LINKS = [
  { id: "photos", label: "Photos" },
  { id: "amenities", label: "Amenities" },
  { id: "reviews", label: "Reviews" },
  { id: "location", label: "Location" },
];

export function StickyNav({ visible, active, listing, nights, total, onReserve, reserveLabel = "Reserve", reserving = false }) {
  return (
    <div className={`sticky-nav ${visible ? "visible" : ""}`}>
      <div className="wrap nav-inner">
        <nav aria-label="Listing sections">
          {LINKS.map((link) => (
            <a key={link.id} href={`#${link.id}`} className={active === link.id ? "active" : ""}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="nav-book">
          <div>
            {total ? (
              <p><strong>{formatInr(total)}</strong> <span>for {nights} night{nights === 1 ? "" : "s"}</span></p>
            ) : (
              <p><strong>Add dates</strong> <span>for prices</span></p>
            )}
            <p className="nav-rating"><IconStar /> {listing.rating} · {listing.reviewCount} reviews</p>
          </div>
          <button type="button" className="reserve reserve-small" onClick={onReserve} disabled={reserving}>{reserveLabel}</button>
        </div>
      </div>
    </div>
  );
}

function IconStar() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#222" d="m12 2 2.9 6.3L22 9.2l-5 4.8 1.2 6.8L12 17.8 5.8 20.8 7 14 2 9.2l7.1-.9L12 2Z" />
    </svg>
  );
}
