import { beforeEach, describe, expect, it } from "vitest";
import { loadDb } from "./db";
import { createSeedDb, DEMO_DB_KEY } from "./seed";

beforeEach(() => localStorage.clear());

describe("demo database migration", () => {
  it("replaces legacy fictional coach labels without losing related records", () => {
    const legacy = createSeedDb();
    legacy.version = 2;
    const previousNames = [
      "Ego Jinpachi",
      "Ego (Archery)",
      "Ego (Volleyball)",
      "Ego (Athletics)",
      "Ego (Cycling)",
      "Ego (Table Tennis)",
      "Ego (Squash)",
    ];
    legacy.coaches.slice(0, previousNames.length).forEach((coach, index) => {
      coach.name = previousNames[index];
      delete coach.is_demo;
      legacy.trainingSessions
        .filter((session) => session.coach_id === coach.coach_id)
        .forEach((session) => { session.coach_name = coach.name; });
    });
    legacy.members.push({
      member_id: 999,
      name: "Existing Demo Member",
      age: 28,
      gender: "Other",
      phone: "9876500999",
      email: "existing@example.test",
      address: "Mumbai",
    });
    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(legacy));

    const migrated = loadDb();
    const coach = migrated.coaches.find((item) => item.coach_id === 1);
    const session = migrated.trainingSessions.find((item) => item.coach_id === 1);

    expect(migrated.coaches.slice(0, previousNames.length).map((item) => item.name)).toEqual([
      "Kabir Khanna",
      "Riya Mehta",
      "Neha Rao",
      "Arjun Menon",
      "Aditya Patil",
      "Ananya Shah",
      "Devika Nair",
    ]);
    expect(migrated.coaches.slice(0, previousNames.length).every((item) => item.is_demo)).toBe(true);
    expect(coach).toMatchObject({ coach_id: 1, sport_id: 1, name: "Kabir Khanna" });
    expect(session).toMatchObject({ coach_id: 1, coach_name: "Kabir Khanna" });
    expect(migrated.members.find((member) => member.member_id === 999)).toBeDefined();
    expect(migrated.memberMemberships[0]).toEqual(legacy.memberMemberships[0]);
    expect(migrated.tournamentRegistrations[0]).toEqual(legacy.tournamentRegistrations[0]);
    expect(migrated.version).toBe(3);
    const persisted = JSON.parse(localStorage.getItem(DEMO_DB_KEY) || "null");
    expect(persisted.version).toBe(3);
    expect(persisted.coaches[0].name).toBe("Kabir Khanna");
  });
});
