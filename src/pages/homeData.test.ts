import { describe, expect, it } from "vitest";
import type { Tournament } from "@/types";
import { getTournamentSchedule, getUpcomingTournaments } from "./homeData";

const tournaments: Tournament[] = [
  {
    tournament_id: 2,
    tournament_name: "Later event",
    sport_id: 1,
    sport_name: "Football",
    venue: "North Pitch",
    start_date: "2026-12-18",
    end_date: "2026-12-19",
    entry_fee: 10,
  },
  {
    tournament_id: 1,
    tournament_name: "Sooner event",
    sport_id: 3,
    sport_name: "Tennis",
    venue: "Centre Court",
    start_date: "2026-12-14",
    end_date: "2026-12-15",
    entry_fee: 12,
  },
  {
    tournament_id: 3,
    tournament_name: "Past event",
    sport_id: 2,
    sport_name: "Basketball",
    venue: "Hoop Arena",
    start_date: "2026-12-01",
    end_date: "2026-12-02",
    entry_fee: 8,
  },
];

describe("getUpcomingTournaments", () => {
  it("filters ended events and sorts upcoming fixtures chronologically", () => {
    expect(
      getUpcomingTournaments(tournaments, "2026-12-11").map(
        ({ tournament_id }) => tournament_id,
      ),
    ).toEqual([1, 2]);
  });

  it("removes duplicate tournament records before showing the full schedule", () => {
    expect(
      getUpcomingTournaments([tournaments[1], tournaments[1]], "2026-12-11"),
    ).toHaveLength(1);
  });
});

describe("getTournamentSchedule", () => {
  it("includes completed fixtures and deduplicates the full calendar", () => {
    expect(
      getTournamentSchedule([tournaments[1], tournaments[2], tournaments[0], tournaments[1]]).map(
        ({ tournament_id }) => tournament_id,
      ),
    ).toEqual([3, 1, 2]);
  });
});
