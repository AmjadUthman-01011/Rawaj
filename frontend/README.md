# RAWAJ Frontend

The RAWAJ storefront is a Next.js App Router application. It presents the
menswear catalog and categories using the Express API.

## Run locally

1. Start the backend and connect it to MongoDB. See [`../backend/README.md`](../backend/README.md)
   for backend setup.
2. From this directory, install dependencies and create `.env.local` with the
   backend API URL:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:4000/api
   ```

3. Start the frontend:

   ```sh
   npm install
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

The API base URL should include `/api`. Restart the frontend after changing
`.env.local`.

## Production deployment

Set `NEXT_PUBLIC_API_URL` in the hosting provider's build environment to the
HTTPS API base URL, including `/api` (for example,
`https://api.example.com/api`). This public value is embedded in the frontend
at build time; rebuild after changing it. Do not put secrets in `NEXT_PUBLIC_*`
variables or upload a local `.env.local` file.

Configure the backend `FRONTEND_URL` to the exact storefront origin. For
cookie-based sign-in, prefer a same-site deployment such as
`store.example.com` and `api.example.com`; see the backend production
configuration for the `SameSite` setting and cross-site browser limitations.

### Deploying on Vercel

Create a Vercel project for this repository with **Root Directory** set to
`frontend` and the Next.js framework preset. Set `NEXT_PUBLIC_API_URL` for each
Vercel environment to the matching backend URL ending in `/api`; the backend
must be deployed as its own Vercel project with **Root Directory** set to
`backend`. Connect Vercel Blob to the backend project, not the frontend.

Vercel's default frontend and backend `*.vercel.app` domains may be treated as
cross-site for cookies. For production sign-in, assign same-site custom domains
to both projects (for example, `store.example.com` and `api.example.com`) and
use `COOKIE_SAME_SITE=lax`. Cross-site cookies require
`COOKIE_SAME_SITE=none` and `COOKIE_SECURE=true`, and may still be blocked by
browser privacy settings.

Useful commands:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Create a production build |
| `npm start` | Serve a production build |

## Pages and displayed data

| Route | Page contents and data |
| --- | --- |
| `/` | Home hero and brand content; new-arrival products load six at a time from the paginated products API as the horizontal carousel is scrolled; up to 10 featured categories; style-assistant demo and newsletter form. |
| `/shop` | All active categories from `GET /api/categories?page={page}&limit=100`. Cards display each category’s name, image, and description, with pagination when needed. Selecting a category opens its product listing. |
| `/collections` | All active products from `GET /api/products?page={page}&limit=100`. Product cards display the product name, price, description, and first image, with pagination when needed. |
| `/productCategory/[category]` | Category products from `GET /api/products/category/:category?page={page}&limit=100`, plus category name and description from `GET /api/categories/:id`. The category route value is the category’s MongoDB ID. |
| `/products/[id]` | A single active product from `GET /api/products/:id`: category, name, price, description, image gallery, and available color/size variants and stock. |
| `/cart` | Current cart contents from `GET /api/cart`, with quantity changes, removals, and checkout navigation. |
| `/checkout` | Contact and shipping form backed by the current cart; submits the cart's product IDs and variants through the frontend `POST /api/orders` client and supports cash on delivery. |
| `/my-orders` | Authenticated customer's order history from `GET /api/orders/mine`; results are scoped to the signed-in user. |
| `/admin` | Admin-only dashboard shell. Order, product, and category operations have frontend API helpers; current dashboard metrics, revenue, category mix, and user rows are sample data. |
| `/admin/users` | Admin-only user directory with live search, status filters, pagination, user invitations, suspend/reactivate, and removal actions from `GET/POST/PATCH/DELETE /api/admin/users`. |
| `/about` | Placeholder; no about-page content is currently displayed. |

### Category product data flow

The route contains a category MongoDB ID. The page resolves that ID to the
category, then uses its slug to fetch matching products; the category name is
for display.

```mermaid
flowchart TD
    A["/productCategory/:category (category ID)"] --> B["GET /categories/:id"]
    B --> C["Category: name = Fashion<br/>slug = fashion"]
    C --> D["GET /products/category/:slug"]
    D --> E["Backend filters products by category slug"]
    E --> F["setProducts(response.data)"]
    F --> G["Render products in the category grid"]
```

Product and category endpoints return paginated results. The backend accepts a
maximum page size of 100. Cart contents are persisted by the backend and shared
between pages. Checkout submits to `POST /api/orders`; the backend creates the
order from the server-side cart, reserves current inventory, and clears the cart
transactionally. Order creation requires a MongoDB deployment that supports
transactions. Cash on delivery is the currently supported payment method.

Admin API helpers live in `src/api/admin.js`. They cover product/category
listing and CRUD, image upload, order listing/detail/status updates, and order
deletion. The backend does not currently provide user-management or dashboard
analytics endpoints, so those dashboard panels remain illustrative and cannot
be populated from live data yet.

The header’s “Our Story” link points to `/our-story`, which does not currently
have a matching route.

## Data source

The frontend uses `NEXT_PUBLIC_API_URL` as the Axios base URL. Product and
category data are loaded from the backend API; static editorial copy, the
homepage hero, style-assistant recommendation, and newsletter confirmation are
presentational demo content.

## Staging smoke test

Run these checks against staging after deploying both services:

1. Confirm the API health check at `/api/health` returns HTTP 200.
2. Sign in, reload the page, and sign out to verify the session cookie works.
3. Open the storefront and product detail pages; confirm product and gallery
   images load from the deployed API origin.
4. Place a cash-on-delivery test order, then confirm it appears in `/my-orders`
   for that account and is not visible from another customer account.
5. Verify the intended admin-only pages and actions with a staging admin account.
6. If password reset or invitations are enabled, verify email delivery.

Use disposable staging accounts and test orders; do not use production customer
data for smoke tests.
