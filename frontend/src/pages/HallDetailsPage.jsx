import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';

export default function HallDetailsPage() {
  const { id } = useParams();
  const [hall, setHall] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchHall = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/halls/${id}`);
        setHall(response.data);
      } catch (e) {
        setError(e?.response?.data?.message || 'Could not load hall details');
      } finally {
        setLoading(false);
      }
    };

    fetchHall();
  }, [id]);

  if (loading) return <p>Loading details...</p>;
  if (error) return <p className="error">{error}</p>;
  if (!hall) return <p>Hall not found.</p>;

  return (
    <section className="grid gap">
      <h2>{hall.name}</h2>
      <p className="muted">{hall.location}</p>

      <div className="gallery">
        {hall.images?.map((image) => (
          <img key={image.id} src={image.image_url} alt={hall.name} />
        ))}
      </div>

      <div className="card">
        <p>
          <strong>Price:</strong> Rs {hall.price}
        </p>
        <p>
          <strong>Capacity:</strong> {hall.capacity}
        </p>
        <p>
          <strong>Services:</strong> {hall.services || 'Not listed'}
        </p>
        <p>
          <strong>Description:</strong> {hall.description || 'No description'}
        </p>
        <p>
          <strong>Contact:</strong> {hall.phone || 'Not provided'}
        </p>
      </div>

      <div className="card">
        <h3>Occupied Dates</h3>
        {!hall.occupied_dates?.length && <p>Currently no blocked dates.</p>}
        {!!hall.occupied_dates?.length && (
          <ul className="plain-list">
            {hall.occupied_dates.map((item) => (
              <li key={item.id}>{new Date(item.date).toLocaleDateString()}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
