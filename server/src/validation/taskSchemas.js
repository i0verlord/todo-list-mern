import { z } from "zod";
import { HttpError } from "../lib/httpError.js";
import { PRIORITIES, STATUSES } from "../models/Task.js";

const dateTime = z.iso
  .datetime({ offset: true, error: "Must be an ISO 8601 date and time" })
  .transform((value) => new Date(value));

const title = z.string().trim().min(1, "Title is required").max(120, "Title must be at most 120 characters");

const description = z
  .string()
  .trim()
  .max(1000, "Description must be at most 1000 characters")
  .nullable()
  .transform((value) => (value ? value : null));

const priority = z.enum(PRIORITIES, { error: "Priority must be low, medium or high" }).nullable();

const status = z.enum(STATUSES, { error: "Status must be in_progress or completed" });

const createShape = {
  title,
  dueAt: dateTime,
  description: description.optional(),
  priority: priority.optional(),
  status: status.optional(),
};

export const createTaskSchema = z.object(createShape);

export const updateTaskSchema = z
  .object({
    title: createShape.title.optional(),
    dueAt: createShape.dueAt.optional(),
    description: createShape.description,
    priority: createShape.priority,
    status: createShape.status,
  })
  .refine((value) => Object.keys(value).length > 0, { error: "At least one field is required" });

export const listQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(100, "Search query must be at most 100 characters")
    .optional(),
  from: dateTime.optional(),
  to: dateTime.optional(),
});

export function parseOrThrow(schema, input) {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const details = result.error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));
  throw new HttpError(400, "Validation failed", details);
}
