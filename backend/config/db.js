// config/db.js
// Central MongoDB connection using Mongoose.
// Mongoose is an ODM (Object-Document Mapper): we define schemas/models in JS
// and it translates them into MongoDB collections, queries and transactions.

const mongoose = require("mongoose");

/**
 * Connects to MongoDB using the URI from environment variables.
 * The app should only start listening for requests AFTER this succeeds,
 * otherwise every request would fail at query time.
 */
const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/festflow";

    // mongoose.connect maintains ONE shared connection pool for the app.
    const conn = await mongoose.connect(uri);

    console.log(
      `MongoDB connected: ${conn.connection.host}/${conn.connection.name}`
    );
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    // Exit the process: a server that cannot reach its database is useless.
    process.exit(1);
  }
};

module.exports = connectDB;
