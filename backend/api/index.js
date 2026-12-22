require("dotenv").config();

const app = require("../src/app");
const connectToDatabase = require("../src/config/database");
const {
  validateDeploymentConfig
} = require("../src/config/deployment");

module.exports = async (req, res) => {
  try {
    validateDeploymentConfig();

    await connectToDatabase(process.env.MONGODB_URI);

    return app(req, res);
  } catch (error) {
    const message = String(error.message).replace(
      /(mongodb(?:\+srv)?:\/\/)[^@\s]+@/gi,
      "$1[credentials-redacted]@"
    );

    console.error("API initialization failed:", message);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};