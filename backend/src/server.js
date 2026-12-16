require("dotenv").config();
const app = require("./app");
const connectToDatabase = require("./config/database");

const port = Number(process.env.PORT || 4000);

function logStartupError(error) {
  if (error?.name === "MongooseServerSelectionError") {
    console.error("Could not select a MongoDB server. Check that the Atlas cluster is active,");
    console.error("the client public IP is in Network Access, and the database user and URI are correct.");
  }

  const message = String(error?.message || error || "Unknown error").replace(
    /(mongodb(?:\+srv)?:\/\/)[^@\s]+@/gi,
    "$1[credentials-redacted]@"
  );
  console.error(`Failed to start API server: ${error?.name || "Error"}: ${message}`);
}

async function startServer() {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error("PORT must be an integer between 1 and 65535");
    process.exitCode = 1;
    return;
  }

  if (typeof process.env.JWT_SECRET !== "string" || process.env.JWT_SECRET.length < 32) {
    console.error("JWT_SECRET must be set to a random value of at least 32 characters");
    process.exitCode = 1;
    return;
  }

  if (process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "true") {
    console.error("COOKIE_SECURE must be true in production");
    process.exitCode = 1;
    return;
  }

  try {
    await connectToDatabase(process.env.MONGODB_URI);
  } catch (error) {
    logStartupError(error);
  }

  const server = app.listen(port, () => {
    console.log(`API server listening on port ${port}`);
  });

  let shuttingDown = false;
  function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received; closing server`);
    server.close(async (error) => {
      if (error) {
        console.error("Failed to close the HTTP server", error);
        process.exitCode = 1;
      }

      try {
        await require("mongoose").disconnect();
      } catch (disconnectError) {
        console.error("Failed to close the MongoDB connection", disconnectError);
        process.exitCode = 1;
      }
    });
  }

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };
