import { describe, expect, it } from "vitest";
import type { TrainingSession } from "@/types";
import { getDailySessionCounts, getSportSessionDistribution } from "./dashboardMetrics";

const sessions: TrainingSession[] = [
  {
    session_id: 1,
    sport_id: 1,
    sport_name: "Football",
    coach_id: 1,
    coach_name: "Kabir Khanna",
    facility_id: 1,
    facility_name: "North Pitch",
    session_date: "2026-12-14",
    session_time: "06:00",
    duration: 90,
  },
  {
    session_id: 2,
    sport_id: 1,
    sport_name: "Football",
    coach_id: 1,
    coach_name: "Kabir Khanna",
    facility_id: 1,
    facility_name: "North Pitch",
    session_date: "2026-12-14",
    session_time: "17:30",
    duration: 60,
  },
  {
    session_id: 3,
    sport_id: 4,
    sport_name: "Swimming",
    coach_id: 10,
    coach_name: "Kabir Shah",
    facility_id: 4,
    facility_name: "Olympic Pool",
    session_date: "2026-12-15",
    session_time: "07:30",
    duration: 45,
  },
];

describe("dashboard session visuals", () => {
  it("counts sessions against the displayed ISO week days, including zero days", () => {
    expect(
      getDailySessionCounts(sessions, ["2026-12-14", "2026-12-15", "2026-12-16"]),
    ).toEqual([2, 1, 0]);
  });

  it("groups only actual sessions by sport and sorts busiest first", () => {
    expect(getSportSessionDistribution(sessions)).toEqual([
      { sport_id: 1, sport_name: "Football", sessions: 2 },
      { sport_id: 4, sport_name: "Swimming", sessions: 1 },
    ]);
  });
});
