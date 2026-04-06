import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const defaultForm = {
  id: null,
  name: '',
  location: '',
  capacity: '',
  price: '',
  description: '',
  phone: '',
  services: ''
};

export default function EditHallPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(defaultForm);
  const [dateInput, setDateInput] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loadHall = async () => {
      try {
        const response = await api.get('/my-hall');
        if (response.data) {
          const hall = response.data;
          setForm({
            id: hall.id,
            name: hall.name || '',
            location: hall.location || '',
            capacity: hall.capacity || '',
            price: hall.price || '',
            description: hall.description || '',
            phone: hall.phone || '',
            services: hall.services || ''
          });
          setDateInput(
            (hall.occupied_dates || [])
              .map((item) => new Date(item.date).toISOString().slice(0, 10))
              .join(', ')
          );
        }
      } catch (e) {
        setError(e?.response?.data?.message || 'Could not load hall profile');
      } finally {
        setLoading(false);
      }
    };

    loadHall();
  }, []);

  const submitHall = async () => {
    const payload = {
      name: form.name,
      location: form.location,
      capacity: Number(form.capacity || 0),
      price: Number(form.price || 0),
      description: form.description,
      phone: form.phone,
      services: form.services
    };

    if (!form.id) {
      const created = await api.post('/halls', payload);
      return created.data.id;
    }

    const updated = await api.put(`/halls/${form.id}`, payload);
    return updated.data.id;
  };

  const submitDates = async (hallId) => {
    const parsedDates = dateInput
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);

    if (!parsedDates.length) {
      return;
    }

    await api.post(`/halls/${hallId}/dates`, {
      dates: parsedDates,
      mode: 'replace'
    });
  };

  const submitImages = async (hallId) => {
    if (!files.length) {
      return;
    }

    const formData = new FormData();
    formData.append('hallId', String(hallId));
    files.forEach((file) => formData.append('images', file));

    await api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const hallId = await submitHall();
      await submitDates(hallId);
      await submitImages(hallId);
      setSuccess('Hall profile updated successfully.');
      navigate('/dashboard');
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not save hall profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading edit form...</p>;
  }

  return (
    <section className="grid gap">
      <h2>Edit Hall Profile</h2>
      <form className="card form-grid" onSubmit={onSubmit}>
        <input
          placeholder="Hall name"
          value={form.name}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          required
        />
        <input
          placeholder="Location"
          value={form.location}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, location: e.target.value }))
          }
          required
        />
        <input
          type="number"
          min="0"
          placeholder="Capacity"
          value={form.capacity}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, capacity: e.target.value }))
          }
        />
        <input
          type="number"
          min="0"
          placeholder="Price"
          value={form.price}
          onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
        />
        <input
          placeholder="Phone"
          value={form.phone}
          onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
        />
        <input
          placeholder="Services (comma separated)"
          value={form.services}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, services: e.target.value }))
          }
        />
        <textarea
          rows={4}
          placeholder="Description"
          value={form.description}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, description: e.target.value }))
          }
        />
        <input
          placeholder="Occupied dates (YYYY-MM-DD, comma separated)"
          value={dateInput}
          onChange={(e) => setDateInput(e.target.value)}
        />
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => setFiles(Array.from(e.target.files || []))}
        />
        <button className="btn" disabled={saving} type="submit">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
      {success && <p className="success">{success}</p>}
      {error && <p className="error">{error}</p>}
    </section>
  );
}
