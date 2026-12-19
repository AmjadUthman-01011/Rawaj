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
