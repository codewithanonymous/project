import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function PhotoIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M8 7.5L9.2 6C9.58 5.53 9.77 5.29 10.02 5.14C10.27 5 10.58 5 11.2 5H12.8C13.42 5 13.73 5 13.98 5.14C14.23 5.29 14.42 5.53 14.8 6L16 7.5H18C19.66 7.5 21 8.84 21 10.5V17C21 18.66 19.66 20 18 20H6C4.34 20 3 18.66 3 17V10.5C3 8.84 4.34 7.5 6 7.5H8Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="12" cy="13.2" r="3.2" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

const defaultHallForm = {
  id: null,
  name: '',
  location: '',
  capacity: '',
  price: '',
  description: '',
  phone: '',
  services: ''
};

export default function AdminDashboard() {
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [halls, setHalls] = useState([]);
  const [ownerEmail, setOwnerEmail] = useState({});
  const [ownerPassword, setOwnerPassword] = useState({});
  const [editingHallId, setEditingHallId] = useState(null);
  const [hallForm, setHallForm] = useState(defaultHallForm);
  const [hallFiles, setHallFiles] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadData = async () => {
    setError('');
    try {
      const [reqRes, usersRes, hallsRes] = await Promise.all([
        api.get('/admin/requests'),
        api.get('/admin/users'),
        api.get('/admin/halls')
      ]);
      setRequests(reqRes.data);
      setUsers(usersRes.data);
      setHalls(hallsRes.data);
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not load admin data');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const reviewRequest = async (requestId, action) => {
    setError('');
    setMessage('');
    try {
      let response;
      if (action === 'approve') {
        response = await api.put(`/admin/requests/${requestId}`, {
          action,
          owner: {
            email: ownerEmail[requestId],
            password: ownerPassword[requestId]
          }
        });
      } else {
        response = await api.put(`/admin/requests/${requestId}`, { action });
      }
      if (action === 'approve') {
        const credentials = response.data?.credentials;
        if (credentials?.email && credentials?.password) {
          setMessage(
            `Approved. Owner login -> ${credentials.email} / ${credentials.password}`
          );
        } else {
          setMessage('Request approved successfully');
        }
      } else {
        setMessage(`Request ${action}d successfully`);
      }
      loadData();
    } catch (e) {
      setError(e?.response?.data?.message || `Could not ${action} request`);
    }
  };

  const startHallEdit = (hall) => {
    setEditingHallId(hall.id);
    setHallForm({
      id: hall.id,
      name: hall.name || '',
      location: hall.location || '',
      capacity: hall.capacity ?? '',
      price: hall.price ?? '',
      description: hall.description || '',
      phone: hall.phone || '',
      services: hall.services || ''
    });
    setHallFiles([]);
  };

  const cancelHallEdit = () => {
    setEditingHallId(null);
    setHallForm(defaultHallForm);
    setHallFiles([]);
  };

  const saveHallChanges = async () => {
    if (!editingHallId) return;
    setError('');
    setMessage('');

    try {
      await api.put(`/halls/${editingHallId}`, {
        name: hallForm.name,
        location: hallForm.location,
        capacity: Number(hallForm.capacity || 0),
        price: Number(hallForm.price || 0),
        description: hallForm.description,
        phone: hallForm.phone,
        services: hallForm.services
      });

      if (hallFiles.length) {
        const payload = new FormData();
        payload.append('hallId', String(editingHallId));
        hallFiles.forEach((file) => payload.append('images', file));
        await api.post('/upload', payload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      setMessage('Hall information updated successfully.');
      cancelHallEdit();
      loadData();
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not update hall');
    }
  };

  const toggleHallStatus = async (hall) => {
    setError('');
    setMessage('');
    try {
      await api.put(`/admin/halls/${hall.id}/status`, {
        isActive: !hall.is_active
      });
      setMessage(
        !hall.is_active
          ? 'Hall listing resumed successfully.'
          : 'Hall listing paused successfully.'
      );
      loadData();
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not update hall listing status');
    }
  };

  const deleteHall = async (hall) => {
    const confirmed = window.confirm(
      `Delete "${hall.name}" permanently? This cannot be undone.`
    );
    if (!confirmed) return;

    setError('');
    setMessage('');
    try {
      await api.delete(`/admin/halls/${hall.id}`);
      setMessage('Hall deleted successfully.');
      if (editingHallId === hall.id) {
        cancelHallEdit();
      }
      loadData();
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not delete hall');
    }
  };

  return (
    <section className="grid gap">
      <div className="row">
        <h2>Admin Dashboard</h2>
        <Link className="btn secondary small" to="/admin/requests">
          Requests View
        </Link>
      </div>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <div className="card">
        <h3>Pending Requests</h3>
        {!requests.length && <p>No contact requests yet.</p>}
        {requests.map((request) => (
          <div key={request.id} className="divider">
            <p>
              <strong>{request.hall_name}</strong> - {request.location}
            </p>
            <p>
              {request.name} | {request.phone} | Capacity: {request.capacity} |{' '}
              {request.status}
            </p>
            <p className="muted">{request.message}</p>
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
            {request.status === 'pending' && (
              <div className="actions-stack">
                <input
                  type="email"
                  placeholder="Owner email"
                  value={ownerEmail[request.id] || ''}
                  onChange={(e) =>
                    setOwnerEmail((prev) => ({
                      ...prev,
                      [request.id]: e.target.value
                    }))
                  }
                />
                <input
                  type="password"
                  placeholder="Temp password"
                  value={ownerPassword[request.id] || ''}
                  onChange={(e) =>
                    setOwnerPassword((prev) => ({
                      ...prev,
                      [request.id]: e.target.value
                    }))
                  }
                />
                <div className="row">
                  <button
                    className="btn small"
                    type="button"
                    onClick={() => reviewRequest(request.id, 'approve')}
                  >
                    Approve
                  </button>
                  <button
                    className="btn ghost small"
                    type="button"
                    onClick={() => reviewRequest(request.id, 'reject')}
                  >
                    Reject
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="card">
        <h3>Manage Halls</h3>
        {!halls.length && <p>No halls available.</p>}
        {halls.map((hall) => (
          <div key={hall.id} className="divider">
            <p>
              <strong>{hall.name}</strong> - {hall.location}
            </p>
            <p className="muted">
              Owner: {hall.owner_name || 'N/A'} ({hall.owner_email || 'N/A'})
            </p>
            <p>
              Capacity: {hall.capacity} | Price: Rs {hall.price} | Status:{' '}
              {hall.is_active ? 'Active' : 'Paused'}
            </p>
            <div className="row">
              <button
                className="btn small"
                type="button"
                onClick={() => startHallEdit(hall)}
              >
                Edit Hall Info
              </button>
              <button
                className="btn ghost small"
                type="button"
                onClick={() => toggleHallStatus(hall)}
              >
                {hall.is_active ? 'Pause Listing' : 'Resume Listing'}
              </button>
              <button
                className="btn danger small"
                type="button"
                onClick={() => deleteHall(hall)}
              >
                Delete Hall
              </button>
            </div>

            {editingHallId === hall.id && (
              <div className="admin-hall-editor">
                <input
                  placeholder="Hall name"
                  value={hallForm.name}
                  onChange={(e) =>
                    setHallForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
                <input
                  placeholder="Location"
                  value={hallForm.location}
                  onChange={(e) =>
                    setHallForm((prev) => ({ ...prev, location: e.target.value }))
                  }
                />
                <div className="admin-hall-grid">
                  <input
                    type="number"
                    min="0"
                    placeholder="Capacity"
                    value={hallForm.capacity}
                    onChange={(e) =>
                      setHallForm((prev) => ({ ...prev, capacity: e.target.value }))
                    }
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Price"
                    value={hallForm.price}
                    onChange={(e) =>
                      setHallForm((prev) => ({ ...prev, price: e.target.value }))
                    }
                  />
                </div>
                <input
                  placeholder="Phone"
                  value={hallForm.phone}
                  onChange={(e) =>
                    setHallForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                />
                <input
                  placeholder="Services"
                  value={hallForm.services}
                  onChange={(e) =>
                    setHallForm((prev) => ({ ...prev, services: e.target.value }))
                  }
                />
                <textarea
                  rows={3}
                  placeholder="Description"
                  value={hallForm.description}
                  onChange={(e) =>
                    setHallForm((prev) => ({
                      ...prev,
                      description: e.target.value
                    }))
                  }
                />
                <label className="upload-with-icon">
                  <PhotoIcon />
                  <span>Upload pics</span>
                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={(e) => setHallFiles(Array.from(e.target.files || []))}
                  />
                </label>
                {!!hallFiles.length && (
                  <p className="muted">Selected photos: {hallFiles.length}</p>
                )}
                <div className="row">
                  <button className="btn small" type="button" onClick={saveHallChanges}>
                    Save
                  </button>
                  <button
                    className="btn ghost small"
                    type="button"
                    onClick={cancelHallEdit}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="card">
        <h3>Users</h3>
        <p>Total users: {users.length}</p>
      </div>
    </section>
  );
}
