import type { Equipment } from "@/types";

export const EQUIPMENT_CONDITIONS = [
  "Excellent",
  "Good",
  "Fair",
  "Poor",
  "Unknown",
] as const;

export type EquipmentConditionBand = (typeof EQUIPMENT_CONDITIONS)[number];
export type EquipmentConditionCounts = Record<EquipmentConditionBand, number>;

export function getInventoryUnitCount(items: Equipment[]): number {
  return items.reduce((total, item) => total + Math.max(0, item.quantity), 0);
}

export function getEquipmentConditionCounts(
  items: Equipment[],
): EquipmentConditionCounts {
  const counts: EquipmentConditionCounts = {
    Excellent: 0,
    Good: 0,
    Fair: 0,
    Poor: 0,
    Unknown: 0,
  };
  items.forEach((item) => {
    const condition = EQUIPMENT_CONDITIONS.find(
      (entry) => entry.toLowerCase() === item.equipment_condition?.trim().toLowerCase(),
    ) || "Unknown";
    counts[condition] += 1;
  });
  return counts;
}
