import { describe, expect, it } from "vitest";
import { getSportDiagramKind } from "./SportDiagram";

describe("sport-specific schematics", () => {
  it.each([
    ["Football", "football"],
    ["Basketball", "basketball"],
    ["Cricket", "cricket"],
    ["Tennis", "tennis"],
    ["Badminton", "badminton"],
    ["Table Tennis", "table-tennis"],
    ["Volleyball", "volleyball"],
    ["Swimming", "swimming"],
    ["Athletics", "athletics"],
    ["Cycling", "cycling"],
    ["Archery", "archery"],
    ["Squash", "squash"],
  ])("selects a dedicated %s illustration", (sport, expected) => {
    expect(getSportDiagramKind(sport)).toBe(expected);
  });

  it("does not mislabel unknown sports as another schematic", () => {
    expect(getSportDiagramKind("Fencing")).toBeNull();
  });
});
