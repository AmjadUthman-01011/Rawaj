const express = require("express");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const path = require("path");

const Product = require("./models/product.js")
const route = require("./routes/index.js");
const { globalLimiter } = require("./middlewares/auth/rateLimiters.js");
const connectToDatabase = require("./config/database.js");
const { validateDeploymentConfig } = require("./config/deployment");
const { get } = require("@vercel/blob");
const { Readable } = require("node:stream");
const { pipeline } = require("node:stream/promises");

const app = express();

if (process.env.VERCEL === "1" && process.env.NODE_ENV === "production") {
  validateDeploymentConfig();
}

app.disable("x-powered-by");

// Proxy configuration
if (process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY));
}

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin"
    }
  })
);

// CORS configuration
app.use(
  cors({
    origin: (process.env.FRONTEND_URL).replace(/\/+$/, ""),
    credentials: true,
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS"
    ],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

// Body parsing
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Cookie parsing
app.use(cookieParser());

// Static files
if (
  process.env.NODE_ENV === "production" ||
  process.env.VERCEL === "1"
) {
  app.get(
    "/uploads/products/:productId/:filename",
    async (req, res) => {
      try {
        await connectToDatabase(process.env.MONGODB_URI);
        
        const { productId, filename } = req.params;

        if (
          !/^[a-f0-9]{24}$/i.test(productId) ||
          !/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|gif|avif)$/i.test(filename)
        ) {
          return res.status(400).json({
            message: "Invalid image path"
          });
        }

        const pathname = `uploads/products/${productId}/${filename}`;

        // Only serve images belonging to active products
        const product = await Product.findOne({
          _id: productId,
          isActive: true
        }).lean();

        if (!product) {
          return res.status(404).json({
            message: "Product not found"
          });
        }

        const result = await get(pathname, {
          access: "private"
        });

        if (!result || result.statusCode !== 200) {
          return res.status(404).json({
            message: "Image not found"
          });
        }

        res.setHeader(
          "Content-Type",
          result.blob.contentType
        );

        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Cache-Control", "public, max-age=3600");

        await pipeline(
          Readable.fromWeb(result.stream),
          res
        );

      } catch (error) {
        console.error("Error retrieving Blob image:", error);

        if (!res.headersSent) {
          return res.status(500).json({
            message: "Failed to retrieve image"
          });
        }
      }
    }
  );
} else {
  app.use(
    "/uploads",
    express.static(path.join(__dirname, "../uploads"))
  );
}

// Health check
app.get("/api/health", async (_req, res) => {
  try {
    await connectToDatabase(process.env.MONGODB_URI);

    return res.status(200).json({
      status: "ok",
      database: "connected",
      transactions: "supported",
    });
  } catch (error) {
    const message = String(error.message).replace(
      /(mongodb(?:\+srv)?:\/\/)[^@\s]+@/gi,
      "$1[credentials-redacted]@"
    );

    console.error("Database health check failed:", {
      name: error.name,
      code: error.code,
      message
    });

    return res.status(503).json({
      status: "unavailable",
      database: "disconnected",
      transactions: "unavailable",
    });
  }
});

// API routes
app.use(
  "/api",
  globalLimiter,
  async (_req, _res, next) => {
    try {
      await connectToDatabase(process.env.MONGODB_URI);
      next();
    } catch (error) {
      next(error);
    }
  },
  route
);

// Route not found
app.use((_req, res) => {
  return res.status(404).json({
    data: null,
    error: null,
    success: false,
    message: "Route not found"
  });
});

// Global error handler
app.use((err, _req, res, next) => {
  console.error("Request failed:", err.stack || err);

  if (res.headersSent) {
    return next(err);
  }

  let status = 500;
  let message = "Internal server error";
  let error = null;

  if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Malformed JSON body";
  } else if (err.type === "entity.too.large") {
    status = 413;
    message = "Request body too large";
  } else if (err.name === "ValidationError") {
    status = 400;
    message = "Validation failed";

    error = Object.fromEntries(
      Object.entries(err.errors).map(([field, value]) => [
        field,
        value.message
      ])
    );
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid field value";
  } else if (err.code === 11000) {
    status = 409;
    message = "Resource already exists";
  } else if (Number.isInteger(err.status) && err.status >= 400 && err.status < 600) {
    status = err.status;
    if (err.expose) message = err.message || message;
  } else if (process.env.NODE_ENV === "development") {
    error = err.message;
  }

  return res.status(status).json({
    data: null,
    error,
    success: false,
    message
  });
});

module.exports = app;