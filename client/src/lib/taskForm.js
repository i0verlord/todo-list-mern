import { combineDateTime, formatTime, toDateKey } from "./dates.js";

export const TITLE_MAX = 120;
export const DESCRIPTION_MAX = 1000;
export const PRIORITY_OPTIONS = [
  { value: "", label: "No priority" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

const PRIORITY_VALUES = new Set(PRIORITY_OPTIONS.map((option) => option.value));

const FIELD_BY_PATH = {
  title: "title",
  dueAt: "date",
  description: "description",
  priority: "priority",
};

export function emptyForm(date) {
  return { title: "", time: "", date: toDateKey(date), description: "", priority: "", completed: false };
}

export function formFromTask(task) {
  return {
    title: task.title,
    time: formatTime(task.dueAt),
    date: toDateKey(new Date(task.dueAt)),
    description: task.description ?? "",
    priority: task.priority ?? "",
    completed: task.status === "completed",
  };
}

export function validateForm(form) {
  const errors = {};
  const title = form.title.trim();
  if (!title) errors.title = "Title is required";
  else if (title.length > TITLE_MAX) errors.title = `Title must be at most ${TITLE_MAX} characters`;
  if (!form.time) errors.time = "Time is required";
  if (!form.date) errors.date = "Date is required";
  if (form.description.trim().length > DESCRIPTION_MAX) {
    errors.description = `Description must be at most ${DESCRIPTION_MAX} characters`;
  }
  if (!PRIORITY_VALUES.has(form.priority)) errors.priority = "Priority must be low, medium or high";
  return errors;
}

function normalized(form) {
  return {
    title: form.title.trim(),
    description: form.description.trim() || null,
    priority: form.priority || null,
  };
}

export function toCreateBody(form) {
  return { ...normalized(form), dueAt: combineDateTime(form.date, form.time) };
}

export function toPatch(form, task) {
  const next = normalized(form);
  const initial = formFromTask(task);
  const patch = {};
  if (next.title !== task.title) patch.title = next.title;
  if (next.description !== (task.description ?? null)) patch.description = next.description;
  if (next.priority !== (task.priority ?? null)) patch.priority = next.priority;
  if (form.date !== initial.date || form.time !== initial.time) {
    patch.dueAt = combineDateTime(form.date, form.time);
  }
  if (form.completed !== initial.completed) patch.status = form.completed ? "completed" : "in_progress";
  return patch;
}

export function mapServerErrors(details = []) {
  const fields = {};
  const other = [];
  for (const detail of details) {
    const field = FIELD_BY_PATH[detail.path];
    if (field && !fields[field]) fields[field] = detail.message;
    else if (!field) other.push(detail.message);
  }
  return { fields, other };
}
