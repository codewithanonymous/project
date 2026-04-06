import cloudinary from '../config/cloudinary.js';
import { pool } from '../db.js';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 10;
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp'
]);

function uploadBuffer(buffer, folder = 'function-halls/requests') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(result);
      }
    );

    stream.end(buffer);
  });
}

function validateFiles(files = []) {
  if (!files.length) {
    return 'At least one venue photo is required';
  }

  if (files.length > MAX_FILES) {
    return `You can upload up to ${MAX_FILES} photos`;
  }

  for (const file of files) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return 'Only JPG, JPEG, PNG and WebP files are allowed';
    }

    if (file.size > MAX_FILE_SIZE) {
      return 'Each photo must be 5MB or smaller';
    }
  }

  return null;
}

export async function createContactRequest(req, res, next) {
  try {
    const { name, phone, hallName, location, capacity, message } = req.body;
    const files = req.files || [];

    if (!name || !phone || !hallName || !location || capacity === undefined) {
      return next({
        status: 400,
        message: 'Name, phone, hall name, location and capacity are required'
      });
    }

    const parsedCapacity = Number(capacity);
    if (!Number.isFinite(parsedCapacity) || parsedCapacity < 0) {
      return next({ status: 400, message: 'Capacity must be a valid number' });
    }

    const fileValidationError = validateFiles(files);
    if (fileValidationError) {
      return next({ status: 400, message: fileValidationError });
    }

    const uploaded = [];
    for (const file of files) {
      const result = await uploadBuffer(file.buffer);
      uploaded.push(result.secure_url);
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const requestInsert = await client.query(
        `INSERT INTO contact_requests (name, phone, hall_name, location, capacity, message, status)
         VALUES ($1, $2, $3, $4, $5, $6, 'pending')
         RETURNING id, name, phone, hall_name, location, capacity, message, status, created_at`,
        [
          name.trim(),
          phone.trim(),
          hallName.trim(),
          location.trim(),
          Math.floor(parsedCapacity),
          message || ''
        ]
      );

      const request = requestInsert.rows[0];
      for (const imageUrl of uploaded) {
        await client.query(
          'INSERT INTO contact_request_images (request_id, image_url) VALUES ($1, $2)',
          [request.id, imageUrl]
        );
      }

      await client.query('COMMIT');
      return res.status(201).json({
        ...request,
        images: uploaded
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    return next(error);
  }
}
