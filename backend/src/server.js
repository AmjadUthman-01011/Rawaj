require("dotenv").config();
const app = require("./app");
const connectToDatabase = require("./config/database");
const mongoose = require("mongoose");
const { validateDeploymentConfig } = require("./config/deployment");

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
  let config;
  try {
    config = validateDeploymentConfig();
  } catch (error) {
    logStartupError(error);
    process.exitCode = 1;
    return;
  }

  try {
    await connectToDatabase(process.env.MONGODB_URI);
  } catch (error) {
    logStartupError(error);
    try {
      await mongoose.disconnect();
    } catch (disconnectError) {
      logStartupError(disconnectError);
    }
    process.exitCode = 1;
    return;
  }

  const server = app.listen(config.port, () => {
    console.log(`API server listening on port ${config.port}`);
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
        await mongoose.disconnect();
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
