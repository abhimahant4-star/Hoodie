import "server-only";
import mongoose from "mongoose";

export const hasDb = Boolean(process.env.MONGODB_URI);

// Cached across hot reloads and warm serverless invocations.
const store = globalThis as unknown as { _mongoose?: Promise<typeof mongoose> };

export function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  store._mongoose ??= mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 }).catch((e) => {
    store._mongoose = undefined;
    throw e;
  });
  return store._mongoose;
}
