import { describe, expect, it } from "vitest";
import type { Tournament } from "@/types";
import { getTournamentPhase } from "./competitionData";

const tournament: Tournament = {
  tournament_id: 1,
  tournament_name: "Baseline Open",
  sport_id: 3,
  sport_name: "Tennis",
  venue: "Centre Court",
  start_date: "2026-12-14",
  end_date: "2026-12-16",
  entry_fee: 12,
};

describe("tournament status", () => {
  it.each([
    ["2026-12-13", "upcoming"],
    ["2026-12-14", "ongoing"],
    ["2026-12-16", "ongoing"],
    ["2026-12-17", "completed"],
  ])("classifies %s against the actual event dates", (today, phase) => {
    expect(getTournamentPhase(tournament, today)).toBe(phase);
  });
});
