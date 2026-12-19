import serverless from "serverless-http";
import { createApp } from "../../server/src/app.js";
import { connectDb } from "../../server/src/db.js";

const FUNCTION_PREFIX = "/.netlify/functions/api";

const handleRequest = serverless(createApp());

export async function handler(event, context) {
  await connectDb(process.env.MONGODB_URI);
  const path = `/api${event.path.slice(FUNCTION_PREFIX.length)}`;
  return handleRequest({ ...event, path }, context);
}
