# Function Hall Listing Platform

Full-stack hall listing system with:
- Public hall browse/search
- Hall owner onboarding via contact request and admin approval
- Owner dashboard for hall profile, image uploads, and occupied dates
- Admin panel for request approvals and management

## Tech Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: PostgreSQL
- Image storage: Cloudinary

## Project Structure
```text
backend/
  src/
  sql/schema.sql
frontend/
  src/
```

## 1) Backend Setup
1. `cd backend`
2. `npm install`
3. Copy `.env.example` to `.env` and fill values.
4. Create PostgreSQL database and run `backend/sql/schema.sql`.
5. Start server: `npm run dev`

### First Admin Bootstrap
Call:
`POST /api/auth/bootstrap-admin`

Body:
```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "strongpassword"
}
```

Login compatibility note:
- Backend now supports both `users.password_hash` and legacy `users.password` schemas.
- It also normalizes role casing (`Admin`/`OWNER` to `admin`/`owner`) during auth.
- Login is bcrypt-based. Legacy plain-text passwords are auto-migrated to bcrypt hash on first successful login, so existing credentials continue to work.
- When admin approves an owner request without credentials, default owner credentials are auto-generated and returned in approval response.

## 2) Frontend Setup
1. `cd frontend`
2. `npm install`
3. Copy `.env.example` to `.env`
4. Start app: `npm run dev`

## API Summary

### Public
- `GET /api/halls`
- `GET /api/halls/:id`
- `GET /api/halls/:id/dates`
- `POST /api/requests` (multipart: include `capacity`, at least 1 image in `images`, max 10, 5MB each, JPG/JPEG/PNG/WebP)

### Auth
- `POST /api/auth/login`
- `POST /api/auth/bootstrap-admin`

### Owner
- `GET /api/my-hall`
- `POST /api/halls`
- `PUT /api/halls/:id`
- `POST /api/halls/:id/dates`
- `POST /api/upload` (multipart field: `images`, body: `hallId`)

### Admin
- `GET /api/admin/requests`
- `PUT /api/admin/requests/:id` (approve/reject)
- `GET /api/admin/users`
- `GET /api/admin/halls`
- `PUT /api/admin/halls/:id/status` (`isActive: true/false` to resume/pause listing)
- `DELETE /api/admin/halls/:id` (delete hall)

## Deploy Notes
- Frontend deploy on Vercel (`frontend/`)
- Backend deploy on Render (`backend/`)
- PostgreSQL on Render
- Cloudinary credentials in backend env vars

## Quick Local Start (Command Prompt)
From project root:
```cmd
start-complete.cmd
```

This will:
1. Create/use `function_hall` database.
2. Apply `backend/sql/schema.sql`.
3. Start backend and frontend in separate Command Prompt windows.
