import { describe, expect, it } from "vitest";
import { nowMarker } from "./timetable";

describe("nowMarker", () => {
  it("only returns a marker for the actual day being rendered", () => {
    const now = new Date(2026, 11, 10, 10, 30);
    expect(nowMarker("2026-12-09", 6, 22, now)).toBeNull();
    expect(nowMarker("2026-12-10", 6, 22, now)).toEqual({
      topPx: 324,
      label: "10:30",
    });
  });
});
