import express from "express";
import helmet from "helmet";
import cors from "cors";
import { loadConfig } from "./config.js";
import tasksRouter from "./routes/tasks.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

export function createApp(config = loadConfig()) {
  const app = express();
  app.use(helmet());
  app.use(cors(config.corsOrigins.length ? { origin: config.corsOrigins } : undefined));
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/tasks", tasksRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
