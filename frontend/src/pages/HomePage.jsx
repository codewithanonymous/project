import { Link } from 'react-router-dom';
import OccasionCarousel from '../components/OccasionCarousel';

export default function HomePage() {
  return (
    <div className="grid gap">
      <section className="hero-premium">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">Celebrate Beautifully</p>
            <h1>
              Where Every <span className="hero-highlight">Celebration</span>
              <br />
              Finds Its Perfect <span className="hero-highlight">Space</span>
            </h1>
            <p className="subtitle">
              Discover vibrant wedding-ready venues with ambiance, lights, and
              charm for unforgettable moments.
            </p>
            <div className="hero-actions">
              <Link className="btn hero-btn" to="/halls">
                Explore Venues
              </Link>
              <Link className="btn hero-btn-secondary" to="/list-your-hall">
                List Your Venue
              </Link>
            </div>
          </div>
        </div>
      </section>
      <OccasionCarousel />
    </div>
  );
}
