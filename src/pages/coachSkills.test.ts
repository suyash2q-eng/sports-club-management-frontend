import { describe, expect, it } from "vitest";
import {
  COACH_SKILLS,
  getIllustrativeDemoProfile,
  getOverallRating,
  getRadarPoints,
  type CoachSkillRatings,
} from "./coachSkills";

const ratings: CoachSkillRatings = {
  tacticalKnowledge: 100,
  technicalExpertise: 90,
  communication: 80,
  leadership: 70,
  playerDevelopment: 60,
  matchAnalysis: 50,
};

describe("coach assessment visuals", () => {
  it("calculates the rounded mean across the six labelled assessment values", () => {
    expect(getOverallRating(ratings)).toBe(75);
    expect(COACH_SKILLS).toHaveLength(6);
  });

  it("returns six points and clamps values to the displayed 0–110 scale", () => {
    const points = getRadarPoints(
      { ...ratings, technicalExpertise: 110 },
      120,
      120,
      60,
    ).split(" ");
    expect(points).toHaveLength(6);
    expect(points[0]).toBe("120.0,60.0");
    expect(
      getRadarPoints({ ...ratings, technicalExpertise: 150 }, 120, 120, 60),
    ).toBe(getRadarPoints({ ...ratings, technicalExpertise: 110 }, 120, 120, 60));
  });

  it("limits illustrative profiles to explicitly marked demo coach records", () => {
    const demoCoach = {
      coach_id: 1,
      sport_id: 1,
      sport_name: "Football",
      name: "Kabir Khanna",
      is_demo: true,
    };
    expect(getIllustrativeDemoProfile(demoCoach)).toBeDefined();
    expect(getIllustrativeDemoProfile({ ...demoCoach, is_demo: false })).toBeUndefined();
    expect(
      getIllustrativeDemoProfile({ ...demoCoach, sport_name: "Tennis" }),
    ).toBeUndefined();
  });
});
