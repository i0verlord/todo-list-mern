import { describe, expect, it } from "vitest";
import { emptyForm, formFromTask, mapServerErrors, toCreateBody, toPatch, validateForm } from "./taskForm.js";

const task = {
  id: "t1",
  title: "Write report",
  description: "Quarterly numbers",
  dueAt: new Date(2026, 11, 16, 9, 30).toISOString(),
  priority: "high",
  status: "in_progress",
};

function validForm(overrides = {}) {
  return { ...emptyForm(new Date(2026, 11, 16)), title: "Buy milk", time: "08:15", ...overrides };
}

describe("taskForm", () => {
  it("starts an empty form on the given local day", () => {
    expect(emptyForm(new Date(2026, 0, 2, 23, 59))).toEqual({
      title: "",
      time: "",
      date: "2026-01-02",
      description: "",
      priority: "",
      completed: false,
    });
  });

  it("prefills a form from a task in local date and time", () => {
    expect(formFromTask(task)).toEqual({
      title: "Write report",
      time: "09:30",
      date: "2026-12-16",
      description: "Quarterly numbers",
      priority: "high",
      completed: false,
    });
    expect(formFromTask({ ...task, description: null, priority: null, status: "completed" })).toMatchObject({
      description: "",
      priority: "",
      completed: true,
    });
  });

  it("requires a trimmed title, a time and a date", () => {
    expect(validateForm({ ...emptyForm(new Date()), title: "   ", date: "" })).toEqual({
      title: "Title is required",
      time: "Time is required",
      date: "Date is required",
    });
    expect(validateForm(validForm())).toEqual({});
  });

  it("enforces the server's length and priority rules", () => {
    expect(validateForm(validForm({ title: ` ${"a".repeat(120)} ` }))).toEqual({});
    expect(validateForm(validForm({ title: "a".repeat(121) }))).toEqual({
      title: "Title must be at most 120 characters",
    });
    expect(validateForm(validForm({ description: "d".repeat(1001) }))).toEqual({
      description: "Description must be at most 1000 characters",
    });
    expect(validateForm(validForm({ priority: "urgent" }))).toEqual({
      priority: "Priority must be low, medium or high",
    });
  });

  it("builds a create body with a UTC dueAt and nulls for empty optionals", () => {
    expect(toCreateBody(validForm({ title: "  Buy milk  ", description: "  " }))).toEqual({
      title: "Buy milk",
      description: null,
      priority: null,
      dueAt: new Date(2026, 11, 16, 8, 15).toISOString(),
    });
    expect(toCreateBody(validForm({ description: " 2L ", priority: "low" }))).toMatchObject({
      description: "2L",
      priority: "low",
    });
  });

  it("patches only the fields that changed", () => {
    const unchanged = formFromTask(task);
    expect(toPatch(unchanged, task)).toEqual({});
    expect(toPatch({ ...unchanged, title: " Write report " }, task)).toEqual({});
    expect(toPatch({ ...unchanged, title: "Send report", priority: "" }, task)).toEqual({
      title: "Send report",
      priority: null,
    });
    expect(toPatch({ ...unchanged, time: "10:00", description: "", completed: true }, task)).toEqual({
      dueAt: new Date(2026, 11, 16, 10, 0).toISOString(),
      description: null,
      status: "completed",
    });
    expect(toPatch({ ...unchanged, date: "2026-12-24" }, task)).toEqual({
      dueAt: new Date(2026, 11, 24, 9, 30).toISOString(),
    });
  });

  it("maps server details onto form fields by path", () => {
    expect(
      mapServerErrors([
        { path: "title", message: "Title is required" },
        { path: "dueAt", message: "Must be an ISO 8601 date and time" },
        { path: "status", message: "Status must be in_progress or completed" },
      ]),
    ).toEqual({
      fields: { title: "Title is required", date: "Must be an ISO 8601 date and time" },
      other: ["Status must be in_progress or completed"],
    });
    expect(mapServerErrors(undefined)).toEqual({ fields: {}, other: [] });
  });
});
