import { describe, expect, it } from "vitest";
import { completionPercent, twoDigits } from "./format.js";

describe("format", () => {
  it("zero-pads counts to two digits", () => {
    expect(twoDigits(0)).toBe("00");
    expect(twoDigits(8)).toBe("08");
    expect(twoDigits(50)).toBe("50");
    expect(twoDigits(123)).toBe("123");
  });

  it("computes completion as a rounded percentage", () => {
    expect(completionPercent(1, 4)).toBe(25);
    expect(completionPercent(2, 3)).toBe(67);
    expect(completionPercent(0, 0)).toBe(0);
  });
});
