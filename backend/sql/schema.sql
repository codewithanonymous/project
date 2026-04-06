CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'owner')),
  created_at TIMESTAMP DEFAULT NOW()
);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'users'
      AND column_name = 'password'
  ) THEN
    ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;
    UPDATE users
    SET password_hash = password
    WHERE password_hash IS NULL AND password IS NOT NULL;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS halls (
  id SERIAL PRIMARY KEY,
  owner_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(180) NOT NULL,
  location VARCHAR(200) NOT NULL,
  capacity INTEGER DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  price NUMERIC(12, 2) DEFAULT 0,
  description TEXT DEFAULT '',
  phone VARCHAR(30) DEFAULT '',
  services TEXT DEFAULT '',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS hall_images (
  id SERIAL PRIMARY KEY,
  hall_id INTEGER NOT NULL REFERENCES halls(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS occupied_dates (
  id SERIAL PRIMARY KEY,
  hall_id INTEGER NOT NULL REFERENCES halls(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  UNIQUE (hall_id, date)
);

CREATE TABLE IF NOT EXISTS contact_requests (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  hall_name VARCHAR(180) NOT NULL,
  location VARCHAR(180) NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 0,
  message TEXT DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE halls ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS capacity INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS contact_request_images (
  id SERIAL PRIMARY KEY,
  request_id INTEGER NOT NULL REFERENCES contact_requests(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL
);
