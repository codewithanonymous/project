import { useRef, useState } from 'react';
import api from '../services/api';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 10;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const initialForm = {
  name: '',
  phone: '',
  hallName: '',
  location: '',
  capacity: '',
  message: ''
};

function formatBytes(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function PhotoIcon() {
  return (
    <svg
      width="20"
      height="20"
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

export default function ContactFormPage() {
  const inputRef = useRef(null);
  const [form, setForm] = useState(initialForm);
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const openPicker = () => {
    inputRef.current?.click();
  };

  const addFiles = (incomingFiles) => {
    const selected = Array.from(incomingFiles || []);
    if (!selected.length) return;

    const nextFiles = [...files];
    let validationMessage = '';

    for (const file of selected) {
      if (nextFiles.length >= MAX_FILES) {
        validationMessage = `You can upload up to ${MAX_FILES} photos.`;
        break;
      }

      if (!ACCEPTED_TYPES.includes(file.type)) {
        validationMessage = 'Only JPG, JPEG, PNG and WebP files are allowed.';
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        validationMessage = `File "${file.name}" is larger than 5MB.`;
        continue;
      }

      const duplicate = nextFiles.some(
        (existing) =>
          existing.name === file.name &&
          existing.size === file.size &&
          existing.lastModified === file.lastModified
      );
      if (!duplicate) {
        nextFiles.push(file);
      }
    }

    setFiles(nextFiles);
    if (validationMessage) {
      setError(validationMessage);
    } else {
      setError('');
    }
  };

  const removeFile = (indexToRemove) => {
    setFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const onInputChange = (event) => {
    addFiles(event.target.files);
    event.target.value = '';
  };

  const onDragOver = (event) => {
    event.preventDefault();
    setDragActive(true);
  };

  const onDragLeave = (event) => {
    event.preventDefault();
    setDragActive(false);
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDragActive(false);
    addFiles(event.dataTransfer.files);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (!files.length) {
        throw new Error('Please upload at least one venue photo.');
      }

      const payload = new FormData();
      payload.append('name', form.name);
      payload.append('phone', form.phone);
      payload.append('hallName', form.hallName);
      payload.append('location', form.location);
      payload.append('capacity', form.capacity);
      payload.append('message', form.message);
      files.forEach((file) => payload.append('images', file));

      await api.post('/requests', payload, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setSuccess(
        'Request submitted with photos. Admin will review and contact you after approval.'
      );
      setForm(initialForm);
      setFiles([]);
    } catch (e) {
      setError(
        e?.response?.data?.message ||
          e?.message ||
          'Could not submit request. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="grid gap">
      <h2>List Your Venue</h2>
      <p className="muted">
        Share your hall details and photos for approval. At least one photo is
        required.
      </p>

      <form className="card form-grid" onSubmit={onSubmit}>
        <input
          name="name"
          value={form.name}
          onChange={onChange}
          placeholder="Full name"
          required
        />
        <input
          name="phone"
          value={form.phone}
          onChange={onChange}
          placeholder="Phone number"
          required
        />
        <input
          name="hallName"
          value={form.hallName}
          onChange={onChange}
          placeholder="Hall name"
          required
        />
        <input
          name="location"
          value={form.location}
          onChange={onChange}
          placeholder="Location"
          required
        />
        <input
          type="number"
          min="0"
          name="capacity"
          value={form.capacity}
          onChange={onChange}
          placeholder="Enter hall capacity"
          required
        />

        <div
          className={`upload-dropzone ${dragActive ? 'drag-active' : ''}`}
          onClick={openPicker}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              openPicker();
            }
          }}
        >
          <div className="upload-icon-row">
            <PhotoIcon />
          </div>
          <p className="upload-title">Click to upload or drag and drop</p>
          <p className="upload-subtitle">
            JPG, JPEG, PNG, WebP (Max 5MB each, up to 10 photos)
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          multiple
          className="hidden-file-input"
          onChange={onInputChange}
        />

        {!!files.length && (
          <div className="selected-files">
            {files.map((file, index) => (
              <div key={`${file.name}-${file.lastModified}`} className="file-chip">
                <span>
                  {file.name} ({formatBytes(file.size)})
                </span>
                <button
                  type="button"
                  className="remove-chip"
                  onClick={() => removeFile(index)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        <textarea
          name="message"
          value={form.message}
          onChange={onChange}
          rows={5}
          placeholder="Tell us about your hall"
        />
        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Request'}
        </button>
      </form>

      {success && <p className="success">{success}</p>}
      {error && <p className="error">{error}</p>}
    </section>
  );
}
