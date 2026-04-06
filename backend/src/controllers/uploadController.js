import cloudinary from '../config/cloudinary.js';
import { pool } from '../db.js';

function uploadBuffer(buffer, folder = 'function-halls') {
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

export async function uploadHallImages(req, res, next) {
  try {
    const hallId = Number(req.body.hallId);
    const files = req.files || [];

    if (!hallId) {
      return next({ status: 400, message: 'hallId is required' });
    }

    if (!files.length) {
      return next({ status: 400, message: 'At least one image is required' });
    }

    if (req.user.role !== 'admin') {
      const hallCheck = await pool.query(
        'SELECT id FROM halls WHERE id = $1 AND owner_id = $2',
        [hallId, req.user.id]
      );
      if (!hallCheck.rowCount) {
        return next({ status: 403, message: 'Cannot upload for this hall' });
      }
    }

    const uploaded = [];

    for (const file of files) {
      const result = await uploadBuffer(file.buffer);
      uploaded.push(result.secure_url);
    }

    for (const url of uploaded) {
      await pool.query(
        'INSERT INTO hall_images (hall_id, image_url) VALUES ($1, $2)',
        [hallId, url]
      );
    }

    return res.status(201).json({ urls: uploaded });
  } catch (error) {
    return next(error);
  }
}
