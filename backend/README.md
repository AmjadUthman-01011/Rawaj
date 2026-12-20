# RAWAJ backend

The backend API uses Node.js, Express, and MongoDB through Mongoose.

## Requirements

- Node.js 22 or later
- A MongoDB instance, local or hosted

## Setup

From this directory, install dependencies and create a local environment file:

```sh
npm install
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

Set `MONGODB_URI` in `.env` to your MongoDB connection string and set
`JWT_SECRET` to a random value of at least 32 characters before starting the
server. `JWT_SECRET` is required at startup, even when authentication is not
being used.

```sh
npm run dev
```

The API listens on port `4000` by default. `GET /api/health` reports whether the
server is running and whether the MongoDB connection is connected. Use
`GET /api/products` to fetch active products. Use `npm start` to run without
watch mode.

Password reset email delivery requires `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`, and
`FRONTEND_URL`; if SMTP authentication is enabled, also set `SMTP_USER` and
`SMTP_PASS`. See `.env.example` for the supported settings.

Admin accounts must be provisioned by a trusted operator; public registration
always creates a regular user. Product and category write endpoints require an
authenticated admin session.

## Orders

`POST /api/orders` creates an order from the signed-in user's or guest's
server-side cart. The request supplies customer details, shipping address,
`paymentMethod: "cod"`, and optional notes; prices, variants, and quantities
are read from the cart and current catalog, not trusted from the request.
Creation reserves inventory and removes the cart in one MongoDB transaction,
so the configured MongoDB deployment must support transactions (for example,
a replica set such as Atlas).

For a local standalone MongoDB server, enable a single-node replica set before
placing orders:

1. Stop the MongoDB service and add this to its `mongod.cfg`:

   ```yaml
   replication:
     replSetName: rs0
   ```

2. Restart MongoDB, run `mongosh`, then initialize and verify the replica set:

   ```javascript
   rs.initiate()
   rs.status()
   ```

3. Add `replicaSet=rs0` to the local `MONGODB_URI`, for example:
   `mongodb://127.0.0.1:27017/rawaj?replicaSet=rs0`, then restart the API.

Use the existing MongoDB data directory when changing the service configuration
so the current database is preserved.

Customers can list their own orders at `GET /api/orders/mine` and view one at
`GET /api/orders/mine/:id`. Guest lookup is available through
`POST /api/orders/track` using an order number and email, or
`GET /api/orders/track/:token` with the one-time tracking token returned when
the guest order is created. Admin-only operations include `GET /api/orders`,
`GET /api/orders/:id`, `PUT /api/orders/:id/status`, and
`DELETE /api/orders/:id`.

## Admin user directory

All `/api/admin/users` operations require an authenticated admin session.
`GET /api/admin/users` supports `page`, `limit`, `search`, and `status=active`
or `status=suspended`; each row includes counts and total value for its linked,
non-cancelled orders. `POST /api/admin/users` accepts only `name` and `email`,
creates a regular user, and sends a password setup link. SMTP/password-reset
email must be configured for invitations. `PATCH /api/admin/users/:id/status`
accepts `{ "isActive": boolean }`. `DELETE /api/admin/users/:id` removes users
without order history; accounts with order history should be suspended instead.
The current or last active administrator cannot be suspended or deleted.

## Admin dashboard

`GET /api/admin/dashboard?range=7d|30d|qtd` requires an authenticated admin
session. It returns live user, product, category, and order metrics, revenue
aggregated by day for the selected period, category product mix, low-stock
products, recent orders, and the latest users and products. Cancelled orders
are excluded from revenue.

For Atlas connection failures, confirm the cluster is active, the database user
has access to the database, and the public IP of the machine running this API
is present in the Atlas Network Access IP Access List. The connection timeout
can be adjusted with `DB_SERVER_SELECTION_TIMEOUT_MS` (minimum 1000 ms).

Never commit `.env`; use `.env.example` as the safe template for required
configuration.

## Production deployment

Set production values in the hosting provider's environment-variable settings.
Do not upload or copy a local `.env` file. Configure at least:

- `NODE_ENV=production`
- `MONGODB_URI` for a MongoDB replica set or sharded cluster (standalone MongoDB
  is rejected because checkout requires transactions)
- A randomly generated `JWT_SECRET` of at least 32 characters
- `COOKIE_SECURE=true`
- `FRONTEND_URL` as the exact HTTPS storefront origin, such as
  `https://store.example.com`
- `BASE_URL` as the HTTPS API origin, such as `https://api.example.com`
- `COOKIE_SAME_SITE=lax` when the storefront and API share a site
- A public Vercel Blob store connected to the backend Vercel project for admin
  image uploads
- `TRUST_PROXY=1` on Vercel so client IPs are interpreted correctly behind its
  proxy

Use `COOKIE_SAME_SITE=none` only when the storefront and API are on different
sites; `COOKIE_SECURE=true` is required, and browsers may still restrict
third-party cookies. Prefer same-site custom domains (for example,
`store.example.com` and `api.example.com`) for reliable authentication.

Configure the hosting platform's readiness/health check to request
`/api/health` and require HTTP 200. The long-running server exits without
listening if MongoDB cannot connect or does not support transactions. On Vercel,
the health endpoint connects to MongoDB and returns HTTP 503 when it is
unavailable.

### Deploying the API on Vercel

Create a separate Vercel project from this repository and set its **Root
Directory** to `backend`. Vercel detects the Express app exported from
`src/app.js`; the `main` field in `package.json` points to that serverless
entrypoint. Keep `npm start` for local or persistent-server deployments.

Connect a **public** Vercel Blob store to this backend project. Vercel's
`BLOB_STORE_ID` and OIDC credentials (or `BLOB_READ_WRITE_TOKEN`) are used only
by the server-side image upload helper. The API validates that Blob storage and
`TRUST_PROXY=1` are configured before starting in Vercel production. Existing
seed images are bundled from `public/uploads`; new product and category uploads
are stored in Blob. Uploads through the API are limited to 4 MB to stay within
Vercel Function request limits.

Vercel serves `public/` assets through its CDN and does not serve the
`express.static()` directory. Keep the existing images under `public/uploads`
when adding or replacing seed assets.

After deployment to staging, verify the health check, sign-in/sign-out,
catalog images, a test checkout and its order history, and admin-only flows.
Use staging accounts and test orders; do not run checkout smoke tests against
production customer data.
