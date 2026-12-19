import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { createApp } from "../src/app.js";
import { Task } from "../src/models/Task.js";

const app = createApp({ corsOrigins: [] });

function createTask(dueAt, body = {}) {
  return request(app).post("/api/tasks").send({ title: "Task", dueAt, ...body });
}

function getWeeks(query = "") {
  return request(app).get(`/api/tasks/weeks${query}`);
}

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: "weeks-test" });
  await Task.init();
});

beforeEach(async () => {
  await Task.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
});

describe("GET /api/tasks/weeks", () => {
  it("returns an empty list when there are no tasks", async () => {
    const res = await getWeeks();
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ weeks: [] });
  });

  it("puts Monday and Sunday of the same week in one bucket", async () => {
    await createTask("2026-12-14T00:00:00.000Z");
    await createTask("2026-12-20T23:59:00.000Z");
    const res = await getWeeks();
    expect(res.body.weeks).toEqual([
      { weekStart: "2026-12-14", weekEnd: "2026-12-20", open: 2, completed: 0, total: 2 },
    ]);
  });

  it("splits Sunday 23:30 and Monday 00:30 into consecutive weeks sorted ascending", async () => {
    await createTask("2026-12-21T00:30:00.000Z");
    await createTask("2026-12-20T23:30:00.000Z");
    const res = await getWeeks();
    expect(res.body.weeks).toEqual([
      { weekStart: "2026-12-14", weekEnd: "2026-12-20", open: 1, completed: 0, total: 1 },
      { weekStart: "2026-12-21", weekEnd: "2026-12-27", open: 1, completed: 0, total: 1 },
    ]);
  });

  it("shifts a task across a week boundary according to tz", async () => {
    await createTask("2026-12-20T20:00:00.000Z");
    const utc = await getWeeks("?tz=UTC");
    const kolkata = await getWeeks("?tz=Asia/Kolkata");
    expect(utc.body.weeks[0].weekStart).toBe("2026-12-14");
    expect(kolkata.body.weeks).toEqual([
      { weekStart: "2026-12-21", weekEnd: "2026-12-27", open: 1, completed: 0, total: 1 },
    ]);
  });

  it("updates open and completed counts after a status change", async () => {
    const first = await createTask("2026-12-15T10:00:00.000Z");
    await createTask("2026-12-16T10:00:00.000Z");
    await request(app).patch(`/api/tasks/${first.body.task.id}`).send({ status: "completed" });
    const res = await getWeeks();
    expect(res.body.weeks).toEqual([
      { weekStart: "2026-12-14", weekEnd: "2026-12-20", open: 1, completed: 1, total: 2 },
    ]);
  });

  it("rejects an invalid timezone with the standard error shape", async () => {
    const res = await getWeeks("?tz=Mars/Base");
    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: { message: "Invalid timezone", details: [{ path: "tz", message: "Invalid timezone" }] },
    });
  });

  it("falls back to UTC when tz is empty", async () => {
    await createTask("2026-12-20T20:00:00.000Z");
    const res = await getWeeks("?tz=");
    expect(res.status).toBe(200);
    expect(res.body.weeks[0].weekStart).toBe("2026-12-14");
  });

  it("accepts a lowercase zone name by resolving the canonical one", async () => {
    await createTask("2026-12-20T20:00:00.000Z");
    const res = await getWeeks("?tz=asia/kolkata");
    expect(res.status).toBe(200);
    expect(res.body.weeks[0].weekStart).toBe("2026-12-21");
  });

  it("rejects a repeated tz parameter", async () => {
    const res = await getWeeks("?tz=UTC&tz=Asia/Kolkata");
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe("Invalid timezone");
  });
});
