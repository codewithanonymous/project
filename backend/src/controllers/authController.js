import bcrypt from 'bcryptjs';
import { pool } from '../db.js';
import { signToken } from '../utils/token.js';
import { getUserPasswordConfig } from '../utils/userPasswordConfig.js';

function isBcryptHash(value) {
  return typeof value === 'string' && value.startsWith('$2');
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next({ status: 400, message: 'Email and password are required' });
    }

    const passwordConfig = await getUserPasswordConfig(pool);
    const userResult = await pool.query(
      `SELECT id, name, email, LOWER(role) AS role, ${passwordConfig.selectExpr} AS stored_password
       FROM users
       WHERE LOWER(email) = $1`,
      [email.toLowerCase().trim()]
    );

    if (!userResult.rowCount) {
      return next({ status: 401, message: 'Invalid credentials' });
    }

    const user = userResult.rows[0];
    const storedPassword = user.stored_password;

    let valid = false;
    if (isBcryptHash(storedPassword)) {
      valid = await bcrypt.compare(password, storedPassword);
    } else if (typeof storedPassword === 'string' && password === storedPassword) {
      // Preserve existing credentials: on first successful legacy login,
      // migrate plain-text password to bcrypt hash in-place.
      const hashed = await bcrypt.hash(password, 10);
      await pool.query(
        `UPDATE users
         SET ${passwordConfig.writeColumn} = $1
         WHERE id = $2`,
        [hashed, user.id]
      );
      valid = true;
    }

    if (!valid) {
      return next({ status: 401, message: 'Invalid credentials' });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function bootstrapAdmin(req, res, next) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return next({
        status: 400,
        message: 'Name, email and password are required'
      });
    }

    const passwordConfig = await getUserPasswordConfig(pool);
    const adminCount = await pool.query(
      "SELECT COUNT(*)::int AS count FROM users WHERE LOWER(role) = 'admin'"
    );

    if (adminCount.rows[0].count > 0) {
      return next({
        status: 403,
        message: 'Admin already exists, use admin panel for user management'
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await pool.query(
      `INSERT INTO users (name, email, ${passwordConfig.writeColumn}, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, LOWER(role) AS role`,
      [name.trim(), email.toLowerCase().trim(), passwordHash, 'admin']
    );

    const user = created.rows[0];
    const token = signToken(user);
    return res.status(201).json({ token, user });
  } catch (error) {
    if (error.code === '23505') {
      return next({ status: 409, message: 'Email already exists' });
    }
    return next(error);
  }
}
