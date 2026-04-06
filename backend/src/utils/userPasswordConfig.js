import { pool } from '../db.js';

function hasColumn(rows, name) {
  return rows.some((row) => row.column_name === name);
}

export async function getUserPasswordConfig(queryable = pool) {
  const result = await queryable.query(
    `SELECT column_name
     FROM information_schema.columns
     WHERE table_schema = 'public'
       AND table_name = 'users'
       AND column_name IN ('password_hash', 'password')`
  );

  const hasPasswordHash = hasColumn(result.rows, 'password_hash');
  const hasPassword = hasColumn(result.rows, 'password');

  if (hasPasswordHash && hasPassword) {
    return {
      selectExpr: 'COALESCE(password_hash, password)',
      writeColumn: 'password_hash'
    };
  }

  if (hasPasswordHash) {
    return {
      selectExpr: 'password_hash',
      writeColumn: 'password_hash'
    };
  }

  if (hasPassword) {
    return {
      selectExpr: 'password',
      writeColumn: 'password'
    };
  }

  throw new Error(
    "Users table requires either 'password_hash' or 'password' column."
  );
}
