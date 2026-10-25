import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icons.jsx";
import { useFocusTrap, useScrollLock } from "../hooks/useFocusTrap.js";
import { ReviewCard } from "./ReviewsLocationHost.jsx";
import { Stars } from "./ListingDetails.jsx";

export function Modal({ title, onClose, children, wide = false }) {
  const ref = useRef(null);
  useFocusTrap(true, ref);
  useScrollLock(true);
  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="backdrop" onMouseDown={onClose}>
      <div className={`modal ${wide ? "wide" : ""}`} role="dialog" aria-modal="true" aria-labelledby="dialog-title" ref={ref} onMouseDown={(event) => event.stopPropagation()}>
        <button type="button" className="round-btn modal-close" aria-label="Close" onClick={onClose}><Icon name="close" size={16} /></button>
        {title && <h2 id="dialog-title">{title}</h2>}
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function AmenitiesModal({ listing, onClose }) {
  return (
    <Modal title="What this place offers" onClose={onClose}>
      {listing.amenityGroups.map((group) => (
        <section key={group.title} className="amenity-group">
          <h3>{group.title}</h3>
          <ul>
            {group.items.map((item) => (
              <li key={`${group.title}-${item.label}`}><Icon name={item.icon} size={24} /> {item.label}</li>
            ))}
          </ul>
        </section>
      ))}
    </Modal>
  );
}

export function ReviewsModal({ listing, onClose }) {
  const max = Math.max(...listing.ratingBreakdown.distribution.map((row) => row.count), 1);
  return (
    <Modal title="" wide onClose={onClose}>
      <div className="reviews-modal">
        <aside>
          <div className="review-hero compact">
            <img src={listing.assets.laurelLeft} alt="" />
            <strong>{listing.rating}</strong>
            <img src={listing.assets.laurelRight} alt="" />
          </div>
          <div className="bars">
            {listing.ratingBreakdown.distribution.map((row) => (
              <div key={row.stars} className="bar-row">
                <span>{row.stars}</span>
                <span className="track"><span style={{ width: `${(row.count / max) * 100}%` }} /></span>
              </div>
            ))}
          </div>
          <ul className="modal-scores">
            {listing.ratingBreakdown.categories.map((category) => (
              <li key={category.label}><span>{category.label}</span><b>{category.score.toFixed(1)}</b></li>
            ))}
          </ul>
        </aside>
        <div>
          <h2 id="dialog-title">{listing.reviewCount} reviews</h2>
          <Stars />
          {listing.reviews.map((review) => <ReviewCard key={review.name} review={review} />)}
        </div>
      </div>
    </Modal>
  );
}

export function PhotoTour({ listing, startIndex, saved, onToggleSave, onClose, onOpenPhoto }) {
  const ref = useRef(null);
  const scroller = useRef(null);
  useFocusTrap(true, ref);
  useScrollLock(true);
  const [activeRoom, setActiveRoom] = useState(listing.photos[startIndex]?.roomIndex || 0);

  useEffect(() => {
    const room = listing.photos[startIndex]?.roomIndex || 0;
    document.getElementById(`tour-room-${room}`)?.scrollIntoView({ block: "start" });
  }, [listing.photos, startIndex]);

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    const sections = [...(scroller.current?.querySelectorAll("section") || [])];
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveRoom(Number(visible.target.dataset.index));
    }, { root: scroller.current, threshold: 0.35 });
    sections.forEach((section) => observer.observe(section));
    return () => {
      window.removeEventListener("keydown", onKey);
      observer.disconnect();
    };
  }, [onClose]);

  const roomPhotos = listing.rooms.map((room, roomIndex) => ({
    ...room,
    roomIndex,
    photos: listing.photos.filter((photo) => photo.roomIndex === roomIndex),
  }));

  return (
    <div className="tour" role="dialog" aria-modal="true" aria-label="Photo tour" ref={ref}>
      <header className="tour-bar">
        <button type="button" aria-label="Back" onClick={onClose}><Icon name="back" size={18} /></button>
        <strong>Photo tour</strong>
        <div>
          <button type="button" className="text-btn" aria-label="Share"><Icon name="share" size={16} /></button>
          <button type="button" className={`text-btn ${saved ? "saved" : ""}`} aria-pressed={saved} aria-label="Save" onClick={onToggleSave}>
            <Icon name="heart" size={16} filled={saved} />
          </button>
        </div>
      </header>
      <nav className="tour-nav" aria-label="Photo categories">
        {roomPhotos.map((room) => (
          <button
            type="button"
            key={room.name}
            className={activeRoom === room.roomIndex ? "active" : ""}
            onClick={() => document.getElementById(`tour-room-${room.roomIndex}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
          >
            <img src={room.cover} alt="" />
            {room.name}
          </button>
        ))}
      </nav>
      <div className="tour-scroll" ref={scroller}>
        {roomPhotos.map((room) => (
          <section key={room.name} id={`tour-room-${room.roomIndex}`} data-index={room.roomIndex}>
            <div className="tour-copy">
              <h2>{room.name}</h2>
              {room.amenities && <p>{room.amenities}</p>}
            </div>
            <div className="tour-photos">
              {room.photos.map((photo) => (
                <button type="button" key={photo.src} onClick={() => onOpenPhoto(listing.photos.indexOf(photo))}>
                  <img src={photo.src} alt={photo.alt} />
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function Lightbox({ listing, index, onChange, onClose }) {
  const ref = useRef(null);
  useFocusTrap(true, ref);
  const photo = listing.photos[index];
  const total = listing.photos.length;

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") {
        event.stopImmediatePropagation();
        onClose();
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        if (index < total - 1) onChange(index + 1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        if (index > 0) onChange(index - 1);
      }
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [index, onChange, onClose, total]);

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={photo.room} ref={ref}>
      <header>
        <button type="button" aria-label="Show all photos" onClick={onClose}><Icon name="grid" size={18} /></button>
        <div className="lb-title">
          <strong>{photo.room}</strong>
          <span>Photo tour</span>
        </div>
        <div className="lb-meta">
          <span>{index + 1} of {total}</span>
          <button type="button" aria-label="Close" onClick={onClose}><Icon name="close" size={18} /></button>
        </div>
      </header>
      <button type="button" className="lb-arrow left" aria-label="Previous" disabled={index === 0} onClick={() => onChange(index - 1)}>
        <Icon name="back" size={18} />
      </button>
      <img key={photo.src} src={photo.src} alt={photo.alt} />
      <button type="button" className="lb-arrow right" aria-label="Next" disabled={index === total - 1} onClick={() => onChange(index + 1)}>
        <Icon name="chevronRight" size={18} />
      </button>
    </div>
  );
}
