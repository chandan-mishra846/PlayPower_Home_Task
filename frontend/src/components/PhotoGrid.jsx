import { Icon } from "./Icons.jsx";

export function PhotoGrid({ hero, onOpenTour }) {
  return (
    <section className="photo-grid" id="photos" aria-label="Photo gallery">
      <button type="button" className="photo-cell hero-main" onClick={() => onOpenTour(hero[0].photoIndex)}>
        <img src={hero[0].src} alt={hero[0].alt} />
      </button>
      <div className="photo-side">
        {hero.slice(1).map((photo) => (
          <button type="button" key={photo.src + photo.alt} className="photo-cell" onClick={() => onOpenTour(photo.photoIndex)}>
            <img src={photo.src} alt={photo.alt} />
          </button>
        ))}
      </div>
      <button type="button" className="show-all" onClick={() => onOpenTour(0)}>
        <Icon name="grid" size={14} />
        Show all photos
      </button>
    </section>
  );
}
