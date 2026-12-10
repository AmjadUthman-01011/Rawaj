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
`npm start` to run without watch mode.

Never commit `.env`; use `.env.example` as the safe template for required
configuration.
