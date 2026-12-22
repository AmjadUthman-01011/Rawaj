require("dotenv").config();

const app = require("../src/app");
const connectToDatabase = require("../src/config/database");
const { validateDeploymentConfig } = require("../src/config/deployment");

let connectionPromise;

module.exports = async (req, res) => {
  try {
    validateDeploymentConfig();

    if (!connectionPromise) {
      connectionPromise = Promise.resolve()
        .then(() => connectToDatabase(process.env.MONGODB_URI))
        .catch((error) => {
          connectionPromise = null;
          throw error;
        });
    }

    await connectionPromise;

    return app(req, res);
  } catch (error) {
    console.error("API initialization failed:", error.name);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};