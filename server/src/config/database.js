import mongoose from 'mongoose';

export async function connectDatabase(uri) {
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    bufferCommands: false,
  });
}
export async function databaseReady() {
  if (mongoose.connection.readyState !== 1) return false;
  try {
    const result = await mongoose.connection.db.command(
      { ping: 1 },
      { timeoutMS: 1500 },
    );
    return result.ok === 1;
  } catch {
    return false;
  }
}
export const disconnectDatabase = () => mongoose.disconnect();
