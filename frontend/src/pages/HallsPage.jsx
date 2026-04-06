import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function HallsPage() {
  const [filters, setFilters] = useState({
    location: '',
    capacity: ''
  });
  const [halls, setHalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHalls = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/halls', { params: filters });
      setHalls(response.data);
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not load halls');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHalls();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onFilterChange = (event) => {
    setFilters((prev) => ({
      ...prev,
      [event.target.name]: event.target.value
    }));
  };

  const onSubmit = (event) => {
    event.preventDefault();
    fetchHalls();
  };

  return (
    <section className="grid gap">
      <h2>Browse Halls</h2>
      <form className="card form-grid" onSubmit={onSubmit}>
        <input
          name="location"
          placeholder="Filter by location"
          value={filters.location}
          onChange={onFilterChange}
        />
        <input
          type="number"
          min="0"
          name="capacity"
          placeholder="Minimum capacity"
          value={filters.capacity}
          onChange={onFilterChange}
        />
        <button className="btn" type="submit">
          Search
        </button>
      </form>

      {loading && <p>Loading halls...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !halls.length && <p>No halls found for your filters.</p>}

      <div className="cards">
        {halls.map((hall) => (
          <article className="card hall-card" key={hall.id}>
            {hall.images?.[0]?.image_url && (
              <img src={hall.images[0].image_url} alt={hall.name} />
            )}
            <h3>{hall.name}</h3>
            <p>{hall.location}</p>
            <p>Capacity: {hall.capacity}</p>
            <p>Price: Rs {hall.price}</p>
            <Link className="btn small" to={`/halls/${hall.id}`}>
              View Details
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
