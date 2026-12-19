import mongoose from "mongoose";

export const PRIORITIES = ["low", "medium", "high"];
export const STATUSES = ["in_progress", "completed"];

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
    description: { type: String, default: null, maxlength: 1000 },
    dueAt: { type: Date, required: true },
    priority: { type: String, enum: PRIORITIES, default: null },
    status: { type: String, enum: STATUSES, default: "in_progress" },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        return {
          id: ret._id.toString(),
          title: ret.title,
          description: ret.description ?? null,
          dueAt: ret.dueAt.toISOString(),
          priority: ret.priority ?? null,
          status: ret.status,
          createdAt: ret.createdAt.toISOString(),
          updatedAt: ret.updatedAt.toISOString(),
        };
      },
    },
  },
);

taskSchema.index({ dueAt: 1 });

export const Task = mongoose.models.Task ?? mongoose.model("Task", taskSchema);
