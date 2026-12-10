require("dotenv").config();

const app = require("./app");
const connectToDatabase = require("./config/database");

const port = Number(process.env.PORT || 4000);

async function startServer() {
  try {
    await connectToDatabase(process.env.MONGODB_URI);

    const server = app.listen(port, () => {
      console.log(`API server listening on port ${port}`);
    });

    function shutdown(signal) {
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
  } catch (error) {
    console.error("Failed to start API server", error);
    process.exitCode = 1;
  }
}

startServer();
