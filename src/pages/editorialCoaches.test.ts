import { describe, expect, it } from "vitest";
import { editorialCoaches } from "./editorialCoaches";

describe("editorial coach spotlights", () => {
  it("keeps seven sourced professional profiles separate from club staff records", () => {
    expect(editorialCoaches.map(({ sport }) => sport)).toEqual([
      "Football",
      "Archery",
      "Athletics",
      "Cycling",
      "Table Tennis",
      "Squash",
      "Volleyball",
    ]);
    expect(new Set(editorialCoaches.map(({ name }) => name)).size).toBe(7);
    expect(editorialCoaches.every(({ image, source, credit, bio }) =>
      image.startsWith("/images/coach-portrait-") &&
      source.startsWith("https://") &&
      credit.trim().length > 0 &&
      bio.trim().length > 0,
    )).toBe(true);
  });
});
