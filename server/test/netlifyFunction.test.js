import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Task } from "../src/models/Task.js";
import { disconnectDb } from "../src/db.js";

const PREFIX = "/.netlify/functions/api";
let handler;

function invoke(method, path, body, queryStringParameters = {}, prefix = PREFIX) {
  return handler(
    {
      httpMethod: method,
      path: `${prefix}${path}`,
      headers: { "content-type": "application/json" },
      queryStringParameters,
      body: body === undefined ? null : JSON.stringify(body),
      isBase64Encoded: false,
    },
    {},
  );
}

beforeAll(async () => {
  process.env.MONGODB_URI = `${process.env.MONGODB_URI.replace(/\/?(\?.*)?$/, "/")}netlify-function-test`;
  ({ handler } = await import("../../netlify/functions/api.js"));
});

beforeEach(async () => {
  await invoke("GET", "/health");
  await Task.deleteMany({});
});

afterAll(async () => {
  await disconnectDb();
});

describe("netlify function handler", () => {
  it("serves the health check under the function prefix", async () => {
    const res = await invoke("GET", "/health");
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body)).toEqual({ status: "ok" });
  });

  it("creates and lists tasks", async () => {
    const created = await invoke("POST", "/tasks", { title: "Ship it", dueAt: "2026-12-21T09:30:00.000Z" });
    expect(created.statusCode).toBe(201);
    expect(JSON.parse(created.body).task).toMatchObject({ title: "Ship it", status: "in_progress" });

    const listed = await invoke("GET", "/tasks");
    expect(listed.statusCode).toBe(200);
    const { tasks } = JSON.parse(listed.body);
    expect(tasks).toHaveLength(1);
    expect(tasks[0].title).toBe("Ship it");
  });

  it("passes the query string through", async () => {
    await invoke("POST", "/tasks", { title: "Alpha", dueAt: "2026-12-21T09:30:00.000Z" });
    await invoke("POST", "/tasks", { title: "Beta", dueAt: "2026-12-21T10:30:00.000Z" });
    const res = await invoke("GET", "/tasks", undefined, { q: "alp" });
    expect(JSON.parse(res.body).tasks.map((task) => task.title)).toEqual(["Alpha"]);
  });

  it("returns the JSON 404 for unknown routes", async () => {
    const res = await invoke("GET", "/nope");
    expect(res.statusCode).toBe(404);
    expect(JSON.parse(res.body)).toEqual({ error: { message: "Not found" } });
  });

  it("serves requests whose path keeps the original /api prefix", async () => {
    const health = await invoke("GET", "/health", undefined, {}, "/api");
    expect(health.statusCode).toBe(200);
    expect(JSON.parse(health.body)).toEqual({ status: "ok" });

    const created = await invoke("POST", "/tasks", { title: "Direct", dueAt: "2026-12-21T09:30:00.000Z" }, {}, "/api");
    expect(created.statusCode).toBe(201);

    const found = await invoke("GET", "/tasks", undefined, { q: "dir" }, "/api");
    expect(JSON.parse(found.body).tasks.map((task) => task.title)).toEqual(["Direct"]);
  });
});
