import jwt from 'jsonwebtoken';
import { pool } from '../db.js';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is required');
  }
  return secret;
}

export async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const [, token] = authHeader.split(' ');

    if (!token) {
      return next({ status: 401, message: 'Missing token' });
    }

    const payload = jwt.verify(token, getJwtSecret());
    const userResult = await pool.query(
      'SELECT id, name, email, LOWER(role) AS role FROM users WHERE id = $1',
      [payload.userId]
    );

    if (!userResult.rowCount) {
      return next({ status: 401, message: 'Invalid token user' });
    }

    req.user = userResult.rows[0];
    return next();
  } catch (error) {
    return next({ status: 401, message: 'Unauthorized' });
  }
}

export function authorizeRoles(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next({ status: 401, message: 'Unauthorized' });
    }

    const normalizedUserRole = String(req.user.role || '').toLowerCase();
    const normalizedAllowed = roles.map((role) => String(role).toLowerCase());

    if (!normalizedAllowed.includes(normalizedUserRole)) {
      return next({ status: 403, message: 'Forbidden' });
    }

    return next();
  };
}
