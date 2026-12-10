const mongoose = require("mongoose");

async function connectToDatabase(uri) {
  if (!uri) {
    throw new Error("MONGODB_URI is required to connect to MongoDB");
  }

  if (!/^mongodb(?:\+srv)?:\/\//i.test(uri)) {
    throw new Error("MONGODB_URI must start with mongodb:// or mongodb+srv://");
  }

  const timeout = Number(process.env.DB_SERVER_SELECTION_TIMEOUT_MS || 10000);
  if (!Number.isInteger(timeout) || timeout < 1000) {
    throw new Error("DB_SERVER_SELECTION_TIMEOUT_MS must be an integer of at least 1000");
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: timeout });
  console.log("Connected to MongoDB");
}

module.exports = connectToDatabase;
