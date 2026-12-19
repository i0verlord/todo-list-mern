import { afterAll, describe, expect, it } from "vitest";
import { connectDb, disconnectDb } from "../src/db.js";

describe("connectDb", () => {
  afterAll(disconnectDb);

  it("caches the connection promise", async () => {
    const first = connectDb(process.env.MONGODB_URI);
    const second = connectDb(process.env.MONGODB_URI);
    expect(second).toBe(first);
    await first;
  });
});
