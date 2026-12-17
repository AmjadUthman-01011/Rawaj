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
| `/` | Home hero and brand content; up to 10 new-arrival products from `GET /api/products?page=1&limit=10`; up to 10 featured categories from `GET /api/categories/featured?page=1&limit=10`; style-assistant demo and newsletter form. The “04 PIECES” heading is currently static. |
| `/shop` | All active categories from `GET /api/categories?page={page}&limit=100`. Cards display each category’s name, image, and description, with pagination when needed. Selecting a category opens its product listing. |
| `/collections` | All active products from `GET /api/products?page={page}&limit=100`. Product cards display the product name, price, description, and first image, with pagination when needed. |
| `/productCategory/[category]` | Category products from `GET /api/products/category/:category?page={page}&limit=100`, plus category name and description from `GET /api/categories/:id`. The category route value is the category’s MongoDB ID. |
| `/products/[id]` | A single active product from `GET /api/products/:id`: category, name, price, description, image gallery, and available color/size variants and stock. |
| `/cart` | Current cart contents from `GET /api/cart`, with quantity changes, removals, and checkout navigation. |
| `/checkout` | Contact and shipping form backed by the current cart; submits the cart's product IDs and variants through the frontend `POST /api/orders` client and supports cash on delivery. |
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
