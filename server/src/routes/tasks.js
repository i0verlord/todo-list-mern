import { Router } from "express";
import mongoose from "mongoose";
import { Task } from "../models/Task.js";
import { HttpError } from "../lib/httpError.js";
import {
  createTaskSchema,
  updateTaskSchema,
  listQuerySchema,
  parseOrThrow,
} from "../validation/taskSchemas.js";
import { resolveTimezone, summarizeWeeks } from "../services/weekSummary.js";

const router = Router();

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildFilter({ q, from, to }) {
  const filter = {};
  if (q) {
    const pattern = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ title: pattern }, { description: pattern }];
  }
  if (from || to) {
    filter.dueAt = {};
    if (from) filter.dueAt.$gte = from;
    if (to) filter.dueAt.$lt = to;
  }
  return filter;
}

async function findTaskOrThrow(id) {
  const task = mongoose.isValidObjectId(id) ? await Task.findById(id) : null;
  if (!task) throw new HttpError(404, "Task not found");
  return task;
}

router.get("/", async (req, res) => {
  const query = parseOrThrow(listQuerySchema, req.query);
  const tasks = await Task.find(buildFilter(query)).sort({ dueAt: 1, createdAt: 1, _id: 1 });
  res.json({ tasks });
});

router.get("/weeks", async (req, res) => {
  const weeks = await summarizeWeeks(resolveTimezone(req.query.tz));
  res.json({ weeks });
});

router.post("/", async (req, res) => {
  const data = parseOrThrow(createTaskSchema, req.body ?? {});
  const task = await Task.create(data);
  res.status(201).json({ task });
});

router.get("/:id", async (req, res) => {
  res.json({ task: await findTaskOrThrow(req.params.id) });
});

router.patch("/:id", async (req, res) => {
  const task = await findTaskOrThrow(req.params.id);
  const data = parseOrThrow(updateTaskSchema, req.body ?? {});
  task.set(data);
  await task.save();
  res.json({ task });
});

router.delete("/:id", async (req, res) => {
  const task = await findTaskOrThrow(req.params.id);
  await task.deleteOne();
  res.status(204).end();
});

export default router;
