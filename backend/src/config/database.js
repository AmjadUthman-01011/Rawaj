const mongoose = require("mongoose");

let connectionPromise = null;
let connectionUri = null;

mongoose.connection.on("disconnected", () => {
  connectionPromise = null;
  connectionUri = null;
});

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

  if (connectionPromise) {
    if (connectionUri !== uri) {
      throw new Error("This process is already connected to a different MongoDB URI");
    }
    return connectionPromise;
  }

  connectionUri = uri;
  connectionPromise = (async () => {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: timeout });
    const topology = await mongoose.connection.db.admin().command({ hello: 1 });
    if (!topology.setName && topology.msg !== "isdbgrid") {
      throw new Error(
        "MongoDB must be a replica set or sharded cluster because checkout requires transactions"
      );
    }
    console.log("Connected to transaction-capable MongoDB");
  })();

  try {
    await connectionPromise;
  } catch (error) {
    connectionPromise = null;
    connectionUri = null;
    throw error;
  }
}

module.exports = connectToDatabase;
