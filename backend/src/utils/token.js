import jwt from 'jsonwebtoken';

const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is required');
  }
  return secret;
}

export function signToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      role: user.role
    },
    getJwtSecret(),
    {
      expiresIn
    }
  );
}
