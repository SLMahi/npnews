const mongoose = require('mongoose');

// Cache the connection across serverless invocations.
const cache = global.__npMongo || (global.__npMongo = { promise: null });

async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  if (!cache.promise) {
    cache.promise = mongoose
      .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
      .catch((err) => {
        cache.promise = null;
        throw err;
      });
  }
  await cache.promise;
}

module.exports = { connectDB };
