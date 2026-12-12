import { describe, expect, it } from "vitest";
import type { Equipment } from "@/types";
import { getEquipmentConditionCounts, getInventoryUnitCount } from "./inventoryMetrics";

const inventory: Equipment[] = [
  {
    equipment_id: 1,
    equipment_name: "Match Balls",
    sport_id: 1,
    sport_name: "Football",
    quantity: 8,
    price: 1800,
    equipment_condition: "Good",
    purchase_date: "2026-11-01",
  },
  {
    equipment_id: 2,
    equipment_name: "Kickboards",
    sport_id: 4,
    sport_name: "Swimming",
    quantity: 5,
    price: 650,
    equipment_condition: "Fair",
    purchase_date: null,
  },
  {
    equipment_id: 3,
    equipment_name: "Timing Gates",
    sport_id: 5,
    sport_name: "Athletics",
    quantity: 2,
    price: 18500,
    equipment_condition: null,
    purchase_date: null,
  },
];

describe("equipment inventory summaries", () => {
  it("counts listed equipment units and condition records from source rows", () => {
    expect(getInventoryUnitCount(inventory)).toBe(15);
    expect(getEquipmentConditionCounts(inventory)).toEqual({
      Excellent: 0,
      Good: 1,
      Fair: 1,
      Poor: 0,
      Unknown: 1,
    });
  });

  it("returns zeroed condition groups for an empty inventory", () => {
    expect(getInventoryUnitCount([])).toBe(0);
    expect(getEquipmentConditionCounts([])).toEqual({
      Excellent: 0,
      Good: 0,
      Fair: 0,
      Poor: 0,
      Unknown: 0,
    });
  });
});
