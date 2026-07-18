const mongoose = require('mongoose');

/**
 * Establishes a single, reused connection to MongoDB.
 *
 * System design note:
 * - Mongoose pools connections internally (default poolSize: 5), so a single
 *   `connect()` call at boot is sufficient for many concurrent requests.
 * - `serverSelectionTimeoutMS` fails fast instead of hanging requests when the
 *   database is unreachable, which matters for horizontal scaling / health checks.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 8000,
    });

    console.log(`MongoDB connected: ${conn.connection.host}`);

    mongoose.connection.on('error', (err) => {
      console.error(`MongoDB connection error: ${err}`);
    });

    return conn;
  } catch (error) {
    console.error(`Failed to connect to MongoDB: ${error.message}`);
    // Fail fast in production so orchestrators (PM2 / Docker / k8s) can restart the process.
    process.exit(1);
  }
};

module.exports = connectDB;
