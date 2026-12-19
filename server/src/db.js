import mongoose from "mongoose";

let connectionPromise = null;

export function connectDb(uri) {
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri).catch((error) => {
      connectionPromise = null;
      throw error;
    });
  }
  return connectionPromise;
}

export async function disconnectDb() {
  connectionPromise = null;
  await mongoose.disconnect();
}
