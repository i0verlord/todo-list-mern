import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { createApp } from "../src/app.js";
import { Task } from "../src/models/Task.js";

const app = createApp({ corsOrigins: [] });
const dueAt = "2026-12-21T09:30:00.000Z";

function createTask(body = {}) {
  return request(app).post("/api/tasks").send({ title: "Buy milk", dueAt, ...body });
}

function paths(res) {
  return res.body.error.details.map((detail) => detail.path);
}

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: "tasks-test" });
  await Task.init();
});

beforeEach(async () => {
  await Task.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
});

describe("POST /api/tasks", () => {
  it("creates a task with defaults and the contract shape", async () => {
    const res = await createTask();
    expect(res.status).toBe(201);
    expect(Object.keys(res.body.task).sort()).toEqual(
      ["createdAt", "description", "dueAt", "id", "priority", "status", "title", "updatedAt"],
    );
    expect(res.body.task).toMatchObject({
      title: "Buy milk",
      description: null,
      dueAt,
      priority: null,
      status: "in_progress",
    });
    expect(res.body.task.id).toMatch(/^[a-f0-9]{24}$/);
  });

  it("accepts optional fields, trims, ignores unknown fields", async () => {
    const res = await createTask({
      title: "  Plan  ",
      description: " details ",
      priority: "high",
      status: "completed",
      extra: "x",
    });
    expect(res.status).toBe(201);
    expect(res.body.task).toMatchObject({
      title: "Plan",
      description: "details",
      priority: "high",
      status: "completed",
    });
    expect(res.body.task.extra).toBeUndefined();
  });

  it("normalises offset datetimes to UTC", async () => {
    const res = await createTask({ dueAt: "2026-12-21T15:00:00+05:30" });
    expect(res.status).toBe(201);
    expect(res.body.task.dueAt).toBe("2026-12-21T09:30:00.000Z");
  });

  it("rejects a missing title", async () => {
    const res = await request(app).post("/api/tasks").send({ dueAt });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe("Validation failed");
    expect(paths(res)).toContain("title");
  });

  it("rejects a blank title", async () => {
    const res = await createTask({ title: "   " });
    expect(res.status).toBe(400);
    expect(paths(res)).toContain("title");
  });

  it("rejects a title over 120 characters", async () => {
    const res = await createTask({ title: "a".repeat(121) });
    expect(res.status).toBe(400);
    expect(paths(res)).toContain("title");
  });

  it("rejects a missing dueAt", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "x" });
    expect(res.status).toBe(400);
    expect(paths(res)).toContain("dueAt");
  });

  it("rejects a date-only dueAt", async () => {
    const res = await createTask({ dueAt: "2026-12-21" });
    expect(res.status).toBe(400);
    expect(paths(res)).toContain("dueAt");
  });

  it("rejects a bad priority", async () => {
    const res = await createTask({ priority: "urgent" });
    expect(res.status).toBe(400);
    expect(paths(res)).toContain("priority");
  });

  it("rejects a bad status", async () => {
    const res = await createTask({ status: "done" });
    expect(res.status).toBe(400);
    expect(paths(res)).toContain("status");
  });

  it("rejects a description over 1000 characters", async () => {
    const res = await createTask({ description: "a".repeat(1001) });
    expect(res.status).toBe(400);
    expect(paths(res)).toContain("description");
  });

  it("turns a whitespace description into null", async () => {
    const res = await createTask({ description: "   " });
    expect(res.status).toBe(201);
    expect(res.body.task.description).toBeNull();
  });

  it("rejects a missing body", async () => {
    const res = await request(app).post("/api/tasks");
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe("Validation failed");
  });
});

describe("GET /api/tasks", () => {
  it("returns an empty list", async () => {
    const res = await request(app).get("/api/tasks");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ tasks: [] });
  });

  it("sorts by dueAt then createdAt", async () => {
    await createTask({ title: "late", dueAt: "2026-12-25T10:00:00.000Z" });
    await createTask({ title: "early-first", dueAt: "2026-12-20T10:00:00.000Z" });
    await createTask({ title: "early-second", dueAt: "2026-12-20T10:00:00.000Z" });
    const res = await request(app).get("/api/tasks");
    expect(res.body.tasks.map((task) => task.title)).toEqual(["early-first", "early-second", "late"]);
  });

  describe("search", () => {
    beforeEach(async () => {
      await createTask({ title: "Buy Milk", description: "from the store" });
      await createTask({ title: "Write code", description: "learn C++ basics" });
      await createTask({ title: "Plain", description: "the .* wildcard" });
    });

    const titles = (res) => res.body.tasks.map((task) => task.title).sort();

    it("matches title case-insensitively", async () => {
      const res = await request(app).get("/api/tasks").query({ q: "mILk" });
      expect(titles(res)).toEqual(["Buy Milk"]);
    });

    it("matches description", async () => {
      const res = await request(app).get("/api/tasks").query({ q: "STORE" });
      expect(titles(res)).toEqual(["Buy Milk"]);
    });

    it("escapes c++", async () => {
      const res = await request(app).get("/api/tasks").query({ q: "c++" });
      expect(res.status).toBe(200);
      expect(titles(res)).toEqual(["Write code"]);
    });

    it("escapes .*", async () => {
      const res = await request(app).get("/api/tasks").query({ q: ".*" });
      expect(res.status).toBe(200);
      expect(titles(res)).toEqual(["Plain"]);
    });

    it("trims q and treats empty as no filter", async () => {
      const trimmed = await request(app).get("/api/tasks").query({ q: "  milk  " });
      expect(titles(trimmed)).toEqual(["Buy Milk"]);
      const blank = await request(app).get("/api/tasks").query({ q: "   " });
      expect(blank.body.tasks).toHaveLength(3);
    });

    it("rejects q over 100 characters", async () => {
      const res = await request(app).get("/api/tasks").query({ q: "a".repeat(101) });
      expect(res.status).toBe(400);
      expect(paths(res)).toContain("q");
    });
  });

  describe("date range", () => {
    beforeEach(async () => {
      await createTask({ title: "a", dueAt: "2026-12-20T00:00:00.000Z" });
      await createTask({ title: "b", dueAt: "2026-12-21T00:00:00.000Z" });
      await createTask({ title: "c", dueAt: "2026-12-22T00:00:00.000Z" });
    });

    const titles = (res) => res.body.tasks.map((task) => task.title);

    it("includes from and excludes to", async () => {
      const res = await request(app)
        .get("/api/tasks")
        .query({ from: "2026-12-21T00:00:00.000Z", to: "2026-12-22T00:00:00.000Z" });
      expect(titles(res)).toEqual(["b"]);
    });

    it("supports from only and to only", async () => {
      const from = await request(app).get("/api/tasks").query({ from: "2026-12-21T00:00:00.000Z" });
      expect(titles(from)).toEqual(["b", "c"]);
      const to = await request(app).get("/api/tasks").query({ to: "2026-12-21T00:00:00.000Z" });
      expect(titles(to)).toEqual(["a"]);
    });

    it("rejects invalid values", async () => {
      const badFrom = await request(app).get("/api/tasks").query({ from: "nope" });
      expect(badFrom.status).toBe(400);
      expect(paths(badFrom)).toContain("from");
      const badTo = await request(app).get("/api/tasks").query({ to: "2026-12-21" });
      expect(badTo.status).toBe(400);
      expect(paths(badTo)).toContain("to");
    });
  });
});

describe("GET /api/tasks/:id", () => {
  it("returns a task", async () => {
    const created = await createTask();
    const res = await request(app).get(`/api/tasks/${created.body.task.id}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ task: created.body.task });
  });

  it("404s for an unknown id", async () => {
    const res = await request(app).get(`/api/tasks/${new mongoose.Types.ObjectId()}`);
    expect(res.status).toBe(404);
    expect(res.body.error.message).toBeTypeOf("string");
  });

  it("404s for a malformed id", async () => {
    const res = await request(app).get("/api/tasks/not-an-id");
    expect(res.status).toBe(404);
  });
});

describe("PATCH /api/tasks/:id", () => {
  it("updates a subset of fields", async () => {
    const created = await createTask({ description: "old", priority: "low" });
    const res = await request(app)
      .patch(`/api/tasks/${created.body.task.id}`)
      .send({ title: "New", dueAt: "2026-12-30T08:00:00Z" });
    expect(res.status).toBe(200);
    expect(res.body.task).toMatchObject({
      title: "New",
      dueAt: "2026-12-30T08:00:00.000Z",
      description: "old",
      priority: "low",
    });
  });

  it("clears description and priority with null", async () => {
    const created = await createTask({ description: "old", priority: "high" });
    const res = await request(app)
      .patch(`/api/tasks/${created.body.task.id}`)
      .send({ description: null, priority: null });
    expect(res.status).toBe(200);
    expect(res.body.task.description).toBeNull();
    expect(res.body.task.priority).toBeNull();
  });

  it("turns a whitespace description into null", async () => {
    const created = await createTask({ description: "old" });
    const res = await request(app)
      .patch(`/api/tasks/${created.body.task.id}`)
      .send({ description: "  " });
    expect(res.body.task.description).toBeNull();
  });

  it("toggles status", async () => {
    const created = await createTask();
    const id = created.body.task.id;
    const done = await request(app).patch(`/api/tasks/${id}`).send({ status: "completed" });
    expect(done.body.task.status).toBe("completed");
    const reopened = await request(app).patch(`/api/tasks/${id}`).send({ status: "in_progress" });
    expect(reopened.body.task.status).toBe("in_progress");
  });

  it("rejects an empty body", async () => {
    const created = await createTask();
    const res = await request(app).patch(`/api/tasks/${created.body.task.id}`).send({});
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe("Validation failed");
  });

  it("applies the same validation rules as create", async () => {
    const created = await createTask();
    const res = await request(app)
      .patch(`/api/tasks/${created.body.task.id}`)
      .send({ title: "", dueAt: "2026-12-21", priority: "x", status: "y" });
    expect(res.status).toBe(400);
    expect(paths(res).sort()).toEqual(["dueAt", "priority", "status", "title"]);
  });

  it("404s for unknown and malformed ids", async () => {
    const unknown = await request(app)
      .patch(`/api/tasks/${new mongoose.Types.ObjectId()}`)
      .send({ title: "x" });
    expect(unknown.status).toBe(404);
    const malformed = await request(app).patch("/api/tasks/bad").send({ title: "x" });
    expect(malformed.status).toBe(404);
  });
});

describe("DELETE /api/tasks/:id", () => {
  it("deletes a task", async () => {
    const created = await createTask();
    const res = await request(app).delete(`/api/tasks/${created.body.task.id}`);
    expect(res.status).toBe(204);
    expect(res.text).toBe("");
    const after = await request(app).get(`/api/tasks/${created.body.task.id}`);
    expect(after.status).toBe(404);
  });

  it("404s for unknown and malformed ids", async () => {
    const unknown = await request(app).delete(`/api/tasks/${new mongoose.Types.ObjectId()}`);
    expect(unknown.status).toBe(404);
    const malformed = await request(app).delete("/api/tasks/bad");
    expect(malformed.status).toBe(404);
  });
});
