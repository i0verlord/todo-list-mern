import { afterEach, describe, expect, it, vi } from "vitest";
import express from "express";
import request from "supertest";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { HttpError } from "../src/lib/httpError.js";

function appThrowing(error) {
  const app = express();
  app.get("/boom", async () => {
    throw error;
  });
  app.use(errorHandler);
  return app;
}

describe("errorHandler", () => {
  afterEach(() => vi.restoreAllMocks());

  it("maps HttpError to its status and details", async () => {
    const details = [{ path: "title", message: "required" }];
    const res = await request(appThrowing(new HttpError(422, "Nope", details))).get("/boom");
    expect(res.status).toBe(422);
    expect(res.body).toEqual({ error: { message: "Nope", details } });
  });

  it("hides internal errors behind a 500", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await request(appThrowing(new Error("secret detail"))).get("/boom");
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: { message: "Internal server error" } });
  });
});
