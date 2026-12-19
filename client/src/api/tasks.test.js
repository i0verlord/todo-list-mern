import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, createTask, deleteTask, getWeeks, listTasks, updateTask } from "./tasks.js";

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("tasks api client", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lists tasks with only the provided query params", async () => {
    fetch.mockResolvedValue(jsonResponse(200, { tasks: [{ id: "1" }] }));

    const tasks = await listTasks({ q: "milk", from: "2026-12-14T00:00:00.000Z" });

    expect(tasks).toEqual([{ id: "1" }]);
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe("/api/tasks?q=milk&from=2026-12-14T00%3A00%3A00.000Z");
    expect(options.method).toBe("GET");
  });

  it("omits the query string when no params are given", async () => {
    fetch.mockResolvedValue(jsonResponse(200, { tasks: [] }));

    await listTasks();

    expect(fetch.mock.calls[0][0]).toBe("/api/tasks");
  });

  it("requests weeks with the time zone", async () => {
    fetch.mockResolvedValue(jsonResponse(200, { weeks: [{ weekStart: "2026-12-14" }] }));

    const weeks = await getWeeks("Asia/Kolkata");

    expect(weeks).toEqual([{ weekStart: "2026-12-14" }]);
    expect(fetch.mock.calls[0][0]).toBe("/api/tasks/weeks?tz=Asia%2FKolkata");
  });

  it("creates a task with a JSON body", async () => {
    const task = { id: "1", title: "Buy milk" };
    fetch.mockResolvedValue(jsonResponse(201, { task }));

    const created = await createTask({ title: "Buy milk", dueAt: "2026-12-21T09:30:00.000Z" });

    expect(created).toEqual(task);
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe("/api/tasks");
    expect(options.method).toBe("POST");
    expect(options.headers).toEqual({ "Content-Type": "application/json" });
    expect(JSON.parse(options.body)).toEqual({
      title: "Buy milk",
      dueAt: "2026-12-21T09:30:00.000Z",
    });
  });

  it("patches a task by id", async () => {
    fetch.mockResolvedValue(jsonResponse(200, { task: { id: "1", status: "completed" } }));

    const updated = await updateTask("1", { status: "completed" });

    expect(updated.status).toBe("completed");
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe("/api/tasks/1");
    expect(options.method).toBe("PATCH");
  });

  it("returns null for a 204 response", async () => {
    fetch.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(deleteTask("1")).resolves.toBeNull();
    expect(fetch.mock.calls[0][1].method).toBe("DELETE");
  });

  it("throws ApiError with status, message and details on failure", async () => {
    const details = [{ path: "title", message: "Required" }];
    fetch.mockResolvedValue(
      jsonResponse(400, { error: { message: "Validation failed", details } }),
    );

    const failure = await createTask({}).catch((error) => error);

    expect(failure).toBeInstanceOf(ApiError);
    expect(failure.status).toBe(400);
    expect(failure.message).toBe("Validation failed");
    expect(failure.details).toEqual(details);
  });

  it("throws ApiError with a fallback message when the body is not JSON", async () => {
    fetch.mockResolvedValue(new Response("oops", { status: 502 }));

    const failure = await listTasks().catch((error) => error);

    expect(failure).toBeInstanceOf(ApiError);
    expect(failure.status).toBe(502);
    expect(failure.details).toBeUndefined();
  });
});
