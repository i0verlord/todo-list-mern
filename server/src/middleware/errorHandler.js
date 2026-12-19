import { HttpError } from "../lib/httpError.js";

export function notFoundHandler(req, res) {
  res.status(404).json({ error: { message: "Not found" } });
}

export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    const error = { message: err.message };
    if (err.details) error.details = err.details;
    return res.status(err.status).json({ error });
  }
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: { message: "Malformed JSON body" } });
  }
  console.error(err);
  res.status(500).json({ error: { message: "Internal server error" } });
}
