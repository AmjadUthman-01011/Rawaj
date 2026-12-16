# RAWAJ backend

The backend API uses Node.js, Express, and MongoDB through Mongoose.

## Requirements

- Node.js 20 or later
- A MongoDB instance, local or hosted

## Setup

From this directory, install dependencies and create a local environment file:

```sh
npm install
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

Set `MONGODB_URI` in `.env` to your MongoDB connection string, then start the
development server:

```sh
npm run dev
```

The API listens on port `4000` by default. `GET /api/health` reports whether the
server is running and whether the MongoDB connection is connected. Use
`GET /api/products` to fetch active products. Use `npm start` to run without
watch mode.

Set `JWT_SECRET` to a long, random value before using authentication. Password
reset email delivery requires `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`, and
`FRONTEND_URL`; if SMTP authentication is enabled, also set `SMTP_USER` and
`SMTP_PASS`. See `.env.example` for the supported settings.

Admin accounts must be provisioned by a trusted operator; public registration
always creates a regular user. Product and category write endpoints require an
authenticated admin session.

For Atlas connection failures, confirm the cluster is active, the database user
has access to the database, and the public IP of the machine running this API
is present in the Atlas Network Access IP Access List. The connection timeout
can be adjusted with `DB_SERVER_SELECTION_TIMEOUT_MS` (minimum 1000 ms).

Never commit `.env`; use `.env.example` as the safe template for required
configuration.
