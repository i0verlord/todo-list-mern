import serverless from "serverless-http";
import { createApp } from "../../server/src/app.js";
import { connectDb } from "../../server/src/db.js";

const FUNCTION_PREFIX = "/.netlify/functions/api";

const handleRequest = serverless(createApp());

function toExpressPath(path) {
  if (path.startsWith(FUNCTION_PREFIX)) return `/api${path.slice(FUNCTION_PREFIX.length)}`;
  return path;
}

export async function handler(event, context) {
  await connectDb(process.env.MONGODB_URI);
  return handleRequest({ ...event, path: toExpressPath(event.path) }, context);
}
