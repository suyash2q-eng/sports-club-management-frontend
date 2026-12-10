import { describe, expect, it } from "vitest";
import { getChapterProgress, getVideoTime } from "./homeScroll";

describe("cinematic chapter scroll mapping", () => {
  it("maps the pinned scroll range to normalized progress", () => {
    expect(getChapterProgress(200, 200, 2400, 800)).toBe(0);
    expect(getChapterProgress(1000, 200, 2400, 800)).toBe(0.5);
    expect(getChapterProgress(1800, 200, 2400, 800)).toBe(1);
    expect(getChapterProgress(0, 200, 2400, 800)).toBe(0);
    expect(getChapterProgress(4000, 200, 2400, 800)).toBe(1);
  });

  it("maps clamped progress to an available video time", () => {
    expect(getVideoTime(0, 5)).toBe(0);
    expect(getVideoTime(0.5, 5)).toBe(2.5);
    expect(getVideoTime(1, 5)).toBe(5);
    expect(getVideoTime(-1, 5)).toBe(0);
    expect(getVideoTime(2, 5)).toBe(5);
  });
});
