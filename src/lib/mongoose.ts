import mongoose from "mongoose";

const globalForMongoose = globalThis as unknown as { _mongooseConn?: Promise<void> | null };

/**
 * One shared connection per process. Concurrent requests (and dev hot reloads) share a single in-flight connect so we
 * never open more than one pool.
 */
const dbConnect = async (): Promise<void> => {
  const uri = process.env.MONGODB_URI ?? process.env.MONGODB;
  if (!uri) {
    console.error("MONGODB_URI is not defined in environment variables");
    throw new Error("MONGODB_URI is not defined");
  }

  if (mongoose.connection.readyState === 1) return;

  if (!globalForMongoose._mongooseConn) {
    globalForMongoose._mongooseConn = connectWithRetry(uri).catch((error) => {
      globalForMongoose._mongooseConn = null;
      throw error;
    });
  }
  await globalForMongoose._mongooseConn;
};

// A network hiccup on the way to the database is usually gone a moment later, so retry a few times before failing.
async function connectWithRetry(uri: string): Promise<void> {
  const ATTEMPTS = 3;
  let lastError: unknown;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000, maxPoolSize: 5, maxIdleTimeMS: 30000 });
      return;
    } catch (error) {
      lastError = error;
      console.error(`MongoDB connection error (attempt ${attempt}/${ATTEMPTS}):`, error);
      if (attempt < ATTEMPTS) await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
  throw lastError;
}

export default dbConnect;
