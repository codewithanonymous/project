import { pool } from '../db.js';

async function getHallById(hallId) {
  const hallResult = await pool.query(
    `SELECT h.id, h.owner_id, h.name, h.location, h.capacity, h.is_active, h.price, h.description, h.phone, h.services, h.created_at,
            u.name AS owner_name, u.email AS owner_email
     FROM halls h
     LEFT JOIN users u ON u.id = h.owner_id
     WHERE h.id = $1`,
    [hallId]
  );

  if (!hallResult.rowCount) {
    return null;
  }

  const hall = hallResult.rows[0];
  const imagesResult = await pool.query(
    'SELECT id, image_url FROM hall_images WHERE hall_id = $1 ORDER BY id DESC',
    [hallId]
  );
  const datesResult = await pool.query(
    'SELECT id, date FROM occupied_dates WHERE hall_id = $1 ORDER BY date ASC',
    [hallId]
  );

  return {
    ...hall,
    images: imagesResult.rows,
    occupied_dates: datesResult.rows
  };
}

async function assertHallPermission(reqUser, hallId) {
  if (reqUser.role === 'admin') {
    return true;
  }

  const hallResult = await pool.query(
    'SELECT id FROM halls WHERE id = $1 AND owner_id = $2',
    [hallId, reqUser.id]
  );
  return hallResult.rowCount > 0;
}

export async function listHalls(req, res, next) {
  try {
    const { location, capacity, minPrice, maxPrice } = req.query;

    const clauses = ['h.is_active = TRUE'];
    const values = [];

    if (location) {
      values.push(`%${location}%`);
      clauses.push(`h.location ILIKE $${values.length}`);
    }

    if (capacity) {
      values.push(Number(capacity));
      clauses.push(`h.capacity >= $${values.length}`);
    }

    if (minPrice) {
      values.push(Number(minPrice));
      clauses.push(`h.price >= $${values.length}`);
    }

    if (maxPrice) {
      values.push(Number(maxPrice));
      clauses.push(`h.price <= $${values.length}`);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    const result = await pool.query(
      `SELECT h.id, h.owner_id, h.name, h.location, h.capacity, h.price, h.description, h.phone, h.services, h.created_at,
              COALESCE(
                JSON_AGG(
                  JSON_BUILD_OBJECT('id', hi.id, 'image_url', hi.image_url)
                ) FILTER (WHERE hi.id IS NOT NULL),
                '[]'::json
              ) AS images
       FROM halls h
       LEFT JOIN hall_images hi ON hi.hall_id = h.id
       ${where}
       GROUP BY h.id
       ORDER BY h.created_at DESC`,
      values
    );

    return res.json(result.rows);
  } catch (error) {
    return next(error);
  }
}

export async function getHallDetails(req, res, next) {
  try {
    const hallId = Number(req.params.id);
    const hall = await getHallById(hallId);

    if (!hall) {
      return next({ status: 404, message: 'Hall not found' });
    }

    if (!hall.is_active) {
      return next({ status: 404, message: 'Hall not found' });
    }

    return res.json(hall);
  } catch (error) {
    return next(error);
  }
}

export async function getMyHall(req, res, next) {
  try {
    const hallResult = await pool.query(
      'SELECT id FROM halls WHERE owner_id = $1 LIMIT 1',
      [req.user.id]
    );

    if (!hallResult.rowCount) {
      return res.json(null);
    }

    const hall = await getHallById(hallResult.rows[0].id);
    return res.json(hall);
  } catch (error) {
    return next(error);
  }
}

export async function createHall(req, res, next) {
  try {
    const { name, location, capacity, price, description, phone, services } =
      req.body;

    if (!name || !location) {
      return next({ status: 400, message: 'Name and location are required' });
    }

    const existingHall = await pool.query(
      'SELECT id FROM halls WHERE owner_id = $1',
      [req.user.id]
    );

    if (existingHall.rowCount) {
      return next({
        status: 409,
        message: 'Owner already has a hall. Use update endpoint instead.'
      });
    }

    const inserted = await pool.query(
      `INSERT INTO halls (owner_id, name, location, capacity, price, description, phone, services)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [
        req.user.id,
        name.trim(),
        location.trim(),
        Number(capacity || 0),
        Number(price || 0),
        description || '',
        phone || '',
        services || ''
      ]
    );

    const hall = await getHallById(inserted.rows[0].id);
    return res.status(201).json(hall);
  } catch (error) {
    return next(error);
  }
}

export async function updateHall(req, res, next) {
  try {
    const hallId = Number(req.params.id);

    if (!hallId) {
      return next({ status: 400, message: 'Invalid hall id' });
    }

    const canEdit = await assertHallPermission(req.user, hallId);
    if (!canEdit) {
      return next({ status: 403, message: 'You cannot edit this hall' });
    }

    const { name, location, capacity, price, description, phone, services } =
      req.body;

    const updated = await pool.query(
      `UPDATE halls
       SET name = COALESCE($1, name),
           location = COALESCE($2, location),
           capacity = COALESCE($3, capacity),
           price = COALESCE($4, price),
           description = COALESCE($5, description),
           phone = COALESCE($6, phone),
           services = COALESCE($7, services)
       WHERE id = $8
       RETURNING id`,
      [
        name ?? null,
        location ?? null,
        capacity === undefined ? null : Number(capacity),
        price === undefined ? null : Number(price),
        description ?? null,
        phone ?? null,
        services ?? null,
        hallId
      ]
    );

    if (!updated.rowCount) {
      return next({ status: 404, message: 'Hall not found' });
    }

    const hall = await getHallById(hallId);
    return res.json(hall);
  } catch (error) {
    return next(error);
  }
}

export async function addOccupiedDates(req, res, next) {
  try {
    const hallId = Number(req.params.id);
    const { dates, mode } = req.body;

    if (!Array.isArray(dates) || dates.length === 0) {
      return next({ status: 400, message: 'dates array is required' });
    }

    const canEdit = await assertHallPermission(req.user, hallId);
    if (!canEdit) {
      return next({ status: 403, message: 'You cannot update these dates' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      if (mode === 'replace') {
        await client.query('DELETE FROM occupied_dates WHERE hall_id = $1', [
          hallId
        ]);
      }

      for (const date of dates) {
        await client.query(
          `INSERT INTO occupied_dates (hall_id, date)
           VALUES ($1, $2)
           ON CONFLICT (hall_id, date) DO NOTHING`,
          [hallId, date]
        );
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    const result = await pool.query(
      'SELECT id, date FROM occupied_dates WHERE hall_id = $1 ORDER BY date ASC',
      [hallId]
    );

    return res.status(201).json(result.rows);
  } catch (error) {
    return next(error);
  }
}

export async function getOccupiedDates(req, res, next) {
  try {
    const hallId = Number(req.params.id);
    const result = await pool.query(
      'SELECT id, date FROM occupied_dates WHERE hall_id = $1 ORDER BY date ASC',
      [hallId]
    );
    return res.json(result.rows);
  } catch (error) {
    return next(error);
  }
}
