import { useState } from "react";
import { Avatar, Icon } from "./Icons.jsx";
import { CalendarBoard } from "./CalendarBoard.jsx";

export function ListingDetails({ listing, booking, onShowAmenities }) {
  const [expanded, setExpanded] = useState(false);
  const [original, setOriginal] = useState(false);
  const { capacity } = listing;

  return (
    <div className="details" id="contentLeft">
      <h2 className="property-type">{listing.propertyType}</h2>
      <p className="capacity">
        {capacity.guests} guests · {capacity.bedrooms} bedroom · {capacity.beds} bed · {capacity.bathrooms} bathroom
      </p>

      <div className="favourite">
        <div className="fav-label">
          <img src={listing.assets.laurelLeft} alt="" />
          <strong>Guest<br />favourite</strong>
          <img src={listing.assets.laurelRight} alt="" />
        </div>
        <p>{listing.guestFavourite.summary}</p>
        <div className="fav-score">
          <strong>{listing.rating}</strong>
          <Stars />
        </div>
        <div className="fav-reviews">
          <strong>{listing.reviewCount}</strong>
          <span>Reviews</span>
        </div>
      </div>

      <div className="host-line">
        <Avatar person={{ avatar: listing.host.avatar }} size={46} />
        <div>
          <strong>Hosted by {listing.host.name}</strong>
          <span>{listing.host.years} years hosting</span>
        </div>
      </div>

      <ul className="highlights">
        {listing.highlights.map((item) => (
          <li key={item.title}>
            <Icon name={item.icon} size={24} />
            <div>
              <strong>{item.title}</strong>
              <span>{item.text}</span>
            </div>
          </li>
        ))}
      </ul>

      <p className="translate">
        {original ? "Showing the original wording." : "Some info has been automatically translated."}{" "}
        <button type="button" onClick={() => setOriginal((value) => !value)}>{original ? "Translate" : "Show original"}</button>
      </p>

      <p className={`description ${expanded ? "" : "clamped"}`}>{listing.description}</p>
      <button type="button" className="show-more" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
        {expanded ? "Show less" : "Show more"} <Icon name="chevronRight" size={12} />
      </button>

      <section className="sleep">
        <h2>Where you'll sleep</h2>
        <div className="sleep-grid">
          {listing.sleeping.map((room) => (
            <article key={room.title}>
              <img src={room.image} alt="" />
              <strong>{room.title}</strong>
              <span>{room.detail}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="amenities" id="amenities">
        <h2>What this place offers</h2>
        <ul>
          {listing.previewAmenities.map((item) => (
            <li key={item.label}><Icon name={item.icon} size={24} /> {item.label}</li>
          ))}
        </ul>
        <button type="button" className="outline-btn" onClick={onShowAmenities}>Show all 50 amenities</button>
      </section>

      <CalendarBoard booking={booking} />
    </div>
  );
}

export function Stars({ count = 5 }) {
  return (
    <span className="stars" aria-label={`${count} stars`}>
      {Array.from({ length: count }, (_, index) => <Icon key={index} name="star" size={10} filled />)}
    </span>
  );
}
