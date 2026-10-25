import { useState } from "react";
import { Avatar, Icon } from "./Icons.jsx";
import { Stars } from "./ListingDetails.jsx";

export function Reviews({ listing, onShowAll, onHow }) {
  const max = Math.max(...listing.ratingBreakdown.distribution.map((row) => row.count), 1);
  return (
    <section className="reviews" id="reviews">
      <div className="review-hero">
        <img src={listing.assets.laurelLeft} alt="" />
        <strong>{listing.rating}</strong>
        <img src={listing.assets.laurelRight} alt="" />
      </div>
      <h2>Guest favourite</h2>
      <p className="center muted">{listing.guestFavourite.detail}</p>
      <button type="button" className="linkish center-btn" onClick={onHow}>How reviews work</button>

      <div className="rating-board">
        <div className="bars">
          <p>Overall rating</p>
          {listing.ratingBreakdown.distribution.map((row) => (
            <div key={row.stars} className="bar-row">
              <span>{row.stars}</span>
              <span className="track"><span style={{ width: `${(row.count / max) * 100}%` }} /></span>
            </div>
          ))}
        </div>
        {listing.ratingBreakdown.categories.map((category) => (
          <div key={category.label} className="score-col">
            <strong>{category.label}</strong>
            <b>{category.score.toFixed(1)}</b>
            <Icon name={category.icon === "cleanliness" ? "spray" : category.icon === "accuracy" ? "check" : category.icon === "checkin" ? "key" : category.icon === "communication" ? "chat" : category.icon === "location" ? "map" : "tag"} size={28} />
          </div>
        ))}
      </div>

      <div className="chips">
        {listing.ratingBreakdown.tags.map((tag) => (
          <button type="button" key={tag.label} className="chip">
            <img src={tag.icon} alt="" />
            {tag.label} <span>{tag.count}</span>
          </button>
        ))}
      </div>

      <div className="review-grid">
        {listing.reviews.map((review) => <ReviewCard key={review.name} review={review} />)}
      </div>
      <button type="button" className="outline-btn" onClick={onShowAll}>Show all {listing.reviewCount} reviews</button>
    </section>
  );
}

export function ReviewCard({ review }) {
  const [open, setOpen] = useState(false);
  const long = review.text.length > 180;
  return (
    <article className="review-card">
      <header>
        <Avatar person={review} size={44} />
        <div>
          <strong>{review.name}</strong>
          <span>{review.tenure}</span>
        </div>
      </header>
      <p className="review-meta"><Stars /> <span>· {review.when}</span></p>
      <p className={open || !long ? "" : "clamped"}>{review.text}</p>
      {long && (
        <button type="button" className="show-more" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          {open ? "Show less" : "Show more"}
        </button>
      )}
    </article>
  );
}

export function LocationBlock({ listing, onMore }) {
  const [zoom, setZoom] = useState(1);
  return (
    <section className="location" id="location">
      <h2>Where you’ll be</h2>
      <p>{listing.location.title}</p>
      <div className="map" style={{ "--zoom": zoom }}>
        <button type="button" className="map-search" aria-label="Search"><Icon name="search" size={16} /></button>
        <div className="map-art" aria-hidden="true">
          <span className="blob one" />
          <span className="blob two" />
          <span className="pin"><Icon name="outdoor" size={22} /></span>
        </div>
        <div className="zoom">
          <button type="button" aria-label="Zoom in" onClick={() => setZoom((value) => Math.min(1.4, value + 0.1))}>+</button>
          <button type="button" aria-label="Zoom out" onClick={() => setZoom((value) => Math.max(0.8, value - 0.1))}>−</button>
        </div>
      </div>
      <p className="muted">{listing.location.note}</p>
      <h3>{listing.location.highlightTitle}</h3>
      <p className={onMore ? "" : ""}>{listing.location.highlight}</p>
      <Neighbourhood text={listing.location.highlight} />
    </section>
  );
}

function Neighbourhood({ text }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" className="show-more" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
      {open ? "Show less" : "Show more"} <Icon name="chevronRight" size={12} />
      {open && <span className="sr-only"> {text}</span>}
    </button>
  );
}

export function HostBlock({ listing, onMessage }) {
  const host = listing.host;
  return (
    <section className="host-section" id="host">
      <h2>Meet your host</h2>
      <div className="host-layout">
        <div>
          <div className="host-card">
            <div className="host-identity">
              <span className="host-photo">
                <img src={host.avatar} alt="" />
                <span className="verified" aria-label="Identity verified"><Icon name="tick" size={14} /></span>
              </span>
              <strong>{host.name}</strong>
              <span>{host.role}</span>
            </div>
            <ul>
              <li><b>{host.reviews.toLocaleString("en-IN")}</b><span>Reviews</span></li>
              <li><b className="host-rating">{host.rating} <Icon name="star" size={12} filled /></b><span>Rating</span></li>
              <li><b>{host.years}</b><span>Years hosting</span></li>
            </ul>
          </div>
          <ul className="host-facts">
            {host.facts.map((fact) => (
              <li key={fact.text}><Icon name={fact.icon} size={18} /> {fact.text}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Co-Hosts</h3>
          <ul className="cohosts">
            {host.cohosts.map((person) => (
              <li key={person.name}>
                <Avatar person={person} size={40} />
                <span>{person.name}</span>
              </li>
            ))}
          </ul>
          <h3>Host details</h3>
          <p>Response rate: {host.responseRate}</p>
          <p>{host.responseTime}</p>
          <button type="button" className="message-btn" onClick={onMessage}>Message host</button>
        </div>
      </div>
      <p className="protect"><Icon name="shield" size={16} /> To help protect your payment, always use Airbnb to send money and communicate with hosts.</p>
    </section>
  );
}

export function ThingsToKnow({ listing, onLearn }) {
  const items = [
    { icon: "calendar", ...listing.policies.cancellation },
    { icon: "key", ...listing.policies.rules },
    { icon: "shield", ...listing.policies.safety },
  ];
  return (
    <section className="things">
      <h2>Things to know</h2>
      <div className="things-grid">
        {items.map((item) => (
          <article key={item.title}>
            <Icon name={item.icon} size={28} />
            <h3>{item.title}</h3>
            {item.lines.map((line) => <p key={line}>{line}</p>)}
            <button type="button" className="linkish" onClick={() => onLearn(item)}>Learn more</button>
          </article>
        ))}
      </div>
    </section>
  );
}

export function NearbyStays({ listing }) {
  const pageSize = 5;
  const pages = Math.ceil(listing.nearby.length / pageSize);
  const [page, setPage] = useState(0);
  const visible = listing.nearby.slice(page * pageSize, page * pageSize + pageSize);
  return (
    <section className="nearby" aria-roledescription="carousel" aria-label="More stays nearby">
      <div className="nearby-head">
        <h2>More stays nearby</h2>
        <div className="pager">
          <span>{page + 1} / {pages}</span>
          <button type="button" aria-label="Previous stays" disabled={page === 0} onClick={() => setPage((value) => value - 1)}><Icon name="back" size={14} /></button>
          <button type="button" aria-label="Next stays" disabled={page === pages - 1} onClick={() => setPage((value) => value + 1)}><Icon name="chevronRight" size={14} /></button>
        </div>
      </div>
      <div className="stay-row">
        {visible.map((stay) => (
          <article key={stay.title}>
            <div className="stay-photo"><img src={stay.image} alt="" /></div>
            <h3>{stay.title}</h3>
            <p><span>₹{stay.price.toLocaleString("en-IN")}</span> <Icon name="star" size={12} filled /> {stay.rating.toFixed(stay.rating === 5 ? 1 : 2)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
