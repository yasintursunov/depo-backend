# Depo Backend

Depo Backend is a REST API for managing inventories, items, and custom fields. It uses Google OAuth for authentication and Supabase PostgreSQL for data and session storage.

**Tech stack:** Node.js, Express.js, Supabase PostgreSQL, Passport.js, and Zod.


## What's New

- Reorganized the project into feature-based modules.
- Added environment and request validation with Zod.
- Centralized error handling and pagination.
- Improved authentication, session security, and inventory access controls.
- Removed Google tokens from API responses. Frontend requests must include session cookies (`credentials: 'include'`).
- Fixed version control, custom ID transactions, and full-text search.
- Restricted direct Supabase table access to the backend. Frontend database operations must go through the REST API.
- Removed unused dependencies and added automated tests and health endpoints.

## Installation

**Requirements:** Node.js 22.13+, npm, a Supabase project, and Google OAuth credentials.

### 1. Install dependencies

```powershell
npm ci
```

### 2. Configure environment variables

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Fill in the Supabase and Google OAuth credentials in the `.env` file. Use the generated random value as `SESSION_SECRET`.


Register the same redirect URI as `GOOGLE_CALLBACK_URL` in your Google OAuth settings. Keep secret keys out of the frontend and Git.

### 3. Set up the database

Run the migration files in the Supabase SQL Editor.

- **New database:** Run `001_init.sql`, followed by `002_modules.sql`.
- **Existing database:** If the initial migration has already been applied, back up the database and run only `002_modules.sql`.

### 4. Start the server

```powershell
npm run dev
```

Use `npm start` for a standard server launch. For production, use HTTPS and set `NODE_ENV=production`.

### 5. Run tests and health checks

```powershell
npm test
Invoke-RestMethod http://localhost:8000/health
Invoke-RestMethod http://localhost:8000/health/ready
```

**API base URL:** `http://localhost:8000/api/v1`
