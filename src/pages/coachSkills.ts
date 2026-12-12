import type { Coach } from "@/types";

export const COACH_SKILLS = [
  { key: "technicalExpertise", label: "Technical expertise", short: "TECHNIQUE" },
  { key: "tacticalKnowledge", label: "Tactical knowledge", short: "TACTICS" },
  { key: "communication", label: "Communication", short: "COMMUNICATION" },
  { key: "leadership", label: "Leadership", short: "LEADERSHIP" },
  { key: "playerDevelopment", label: "Player development", short: "DEVELOPMENT" },
  { key: "matchAnalysis", label: "Match analysis", short: "ANALYSIS" },
] as const;

export type CoachSkillKey = (typeof COACH_SKILLS)[number]["key"];
export type CoachSkillRatings = Record<CoachSkillKey, number>;

export interface IllustrativeDemoProfile {
  sportName: string;
  ratings: CoachSkillRatings;
}

const ILLUSTRATIVE_DEMO_PROFILES: Readonly<Record<number, IllustrativeDemoProfile>> = {
  1: {
    sportName: "Football",
    ratings: { tacticalKnowledge: 104, technicalExpertise: 102, communication: 76, leadership: 91, playerDevelopment: 104, matchAnalysis: 106 },
  },
  2: {
    sportName: "Archery",
    ratings: { tacticalKnowledge: 83, technicalExpertise: 95, communication: 88, leadership: 78, playerDevelopment: 85, matchAnalysis: 89 },
  },
  3: {
    sportName: "Volleyball",
    ratings: { tacticalKnowledge: 87, technicalExpertise: 90, communication: 99, leadership: 93, playerDevelopment: 90, matchAnalysis: 89 },
  },
  4: {
    sportName: "Athletics",
    ratings: { tacticalKnowledge: 86, technicalExpertise: 89, communication: 106, leadership: 80, playerDevelopment: 82, matchAnalysis: 87 },
  },
  5: {
    sportName: "Cycling",
    ratings: { tacticalKnowledge: 82, technicalExpertise: 90, communication: 100, leadership: 85, playerDevelopment: 89, matchAnalysis: 86 },
  },
  6: {
    sportName: "Table Tennis",
    ratings: { tacticalKnowledge: 86, technicalExpertise: 101, communication: 91, leadership: 84, playerDevelopment: 92, matchAnalysis: 97 },
  },
  7: {
    sportName: "Squash",
    ratings: { tacticalKnowledge: 88, technicalExpertise: 95, communication: 94, leadership: 82, playerDevelopment: 88, matchAnalysis: 91 },
  },
};

export const DEMO_RATING_NOTICE =
  "Illustrative demo values only · not measured or verified coach assessments";

export function getIllustrativeDemoProfile(
  coach: Pick<Coach, "coach_id" | "is_demo" | "sport_name">,
): IllustrativeDemoProfile | undefined {
  if (!coach.is_demo) return undefined;
  const profile = ILLUSTRATIVE_DEMO_PROFILES[coach.coach_id];
  return profile?.sportName === coach.sport_name ? profile : undefined;
}

export function clampCoachRating(value: number): number {
  return Math.min(110, Math.max(0, Number.isFinite(value) ? value : 0));
}

export function getOverallRating(ratings: CoachSkillRatings): number {
  const total = COACH_SKILLS.reduce(
    (sum, skill) => sum + clampCoachRating(ratings[skill.key]),
    0,
  );
  return Math.round(total / COACH_SKILLS.length);
}

export function getRadarPoints(
  ratings: CoachSkillRatings,
  centerX: number,
  centerY: number,
  radius: number,
): string {
  return COACH_SKILLS.map((skill, index) => {
    const angle = -Math.PI / 2 + (index * Math.PI * 2) / COACH_SKILLS.length;
    const distance = (clampCoachRating(ratings[skill.key]) / 110) * radius;
    const x = centerX + Math.cos(angle) * distance;
    const y = centerY + Math.sin(angle) * distance;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
}
