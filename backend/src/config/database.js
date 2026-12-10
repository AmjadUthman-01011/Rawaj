const mongoose = require("mongoose");

async function connectToDatabase(uri) {
  if (!uri) {
    throw new Error("MONGODB_URI is required to connect to MongoDB");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");
}

module.exports = connectToDatabase;
