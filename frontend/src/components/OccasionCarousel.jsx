const occasions = [
  {
    title: 'Engagements',
    image:
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80'
  },
  {
    title: 'Weddings & Receptions',
    image:
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80'
  },
  {
    title: 'Birthday Celebrations',
    image:
      'https://images.unsplash.com/photo-1464349153735-7db50ed83c84?auto=format&fit=crop&w=900&q=80'
  },
  {
    title: 'Corporate Events',
    image:
      'https://images.unsplash.com/photo-1551818255-e6e10975bc17?auto=format&fit=crop&w=900&q=80'
  },
  {
    title: 'Sangeet & Mehendi',
    image:
      'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=900&q=80'
  },
  {
    title: 'Family Gatherings',
    image:
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80'
  }
];

const loopOccasions = [...occasions, ...occasions];

export default function OccasionCarousel() {
  return (
    <section className="occasion-section">
      <h2 className="occasion-heading">Perfect for Every Occasion</h2>
      <div className="carousel-shell">
        <div className="occasion-track">
          {loopOccasions.map((item, index) => (
            <article className="occasion-tile" key={`${item.title}-${index}`}>
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                decoding="async"
              />
              <p className="occasion-label">{item.title}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
