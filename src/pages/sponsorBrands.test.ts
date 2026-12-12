import { describe, expect, it } from "vitest";
import { sponsorBrands } from "./sponsorBrands";

describe("homepage sponsor marks", () => {
  it("provides distinct named sportswear marks with drawable SVG paths", () => {
    expect(sponsorBrands.map(({ name }) => name)).toEqual([
      "Nike",
      "adidas",
      "PUMA",
      "New Balance",
      "Under Armour",
      "Reebok",
      "FILA",
      "Strava",
    ]);
    expect(sponsorBrands.every(({ icon }) => icon.path.length > 0)).toBe(true);
    expect(new Set(sponsorBrands.map(({ icon }) => icon.slug)).size).toBe(8);
  });
});
