import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Dashboard() {
  const [hall, setHall] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMyHall = async () => {
      setLoading(true);
      try {
        const response = await api.get('/my-hall');
        setHall(response.data);
      } catch (e) {
        setError(e?.response?.data?.message || 'Could not load hall');
      } finally {
        setLoading(false);
      }
    };

    fetchMyHall();
  }, []);

  return (
    <section className="grid gap">
      <h2>Owner Dashboard</h2>
      {loading && <p>Loading your hall data...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !hall && (
        <div className="card">
          <p>No hall profile found yet.</p>
          <Link className="btn" to="/dashboard/edit-hall">
            Create Hall Profile
          </Link>
        </div>
      )}

      {!loading && hall && (
        <div className="card">
          <h3>{hall.name}</h3>
          <p>{hall.location}</p>
          <p>Capacity: {hall.capacity}</p>
          <p>Price: Rs {hall.price}</p>
          <p>Services: {hall.services || 'Not listed'}</p>
          <p>Blocked Dates: {hall.occupied_dates?.length || 0}</p>
          <Link className="btn" to="/dashboard/edit-hall">
            Edit Hall
          </Link>
        </div>
      )}
    </section>
  );
}
