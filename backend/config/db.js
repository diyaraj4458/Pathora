import mongoose from 'mongoose';

/**
 * Connect to MongoDB using Mongoose.
 * @param {string} uri - MongoDB connection string.
 */
export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is required to connect to MongoDB.');
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri, {
    autoIndex: true,
  });

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}
