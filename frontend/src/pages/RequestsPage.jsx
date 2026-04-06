import { useEffect, useState } from 'react';
import api from '../services/api';

export default function RequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadRequests = async () => {
      try {
        const response = await api.get('/admin/requests');
        setRequests(response.data);
      } catch (e) {
        setError(e?.response?.data?.message || 'Could not load requests');
      } finally {
        setLoading(false);
      }
    };

    loadRequests();
  }, []);

  if (loading) return <p>Loading requests...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <section className="grid gap">
      <h2>All Owner Requests</h2>
      <div className="card">
        {!requests.length && <p>No requests found.</p>}
        {requests.map((request) => (
          <div key={request.id} className="divider">
            <p>
              <strong>{request.hall_name}</strong> ({request.location})
            </p>
            <p>
              {request.name} | {request.phone} | Capacity: {request.capacity} |
              {' '}Status: {request.status}
            </p>
            {!!request.images?.length && (
              <div className="request-image-grid">
                {request.images.slice(0, 4).map((image) => (
                  <img
                    key={image.id}
                    src={image.image_url}
                    alt={request.hall_name}
                    loading="lazy"
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
