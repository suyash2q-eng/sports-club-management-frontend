import { describe, expect, it } from "vitest";
import type {
  Attendance,
  Member,
  MemberMembership,
  TrainingSession,
} from "@/types";
import {
  buildMemberDirectoryIndex,
  filterAndSortMembers,
} from "./memberDirectory";

const members: Member[] = [
  { member_id: 1, name: "Aarav Mehta", age: 27, gender: "Male", phone: "9876500001", email: "aarav@example.test", address: "Mumbai" },
  { member_id: 2, name: "Diya Sharma", age: 24, gender: "Female", phone: "9876500002", email: "diya@example.test", address: "Mumbai" },
  { member_id: 3, name: "Kabir Singh", age: 31, gender: "Male", phone: "9876500003", email: "kabir@example.test", address: "Mumbai" },
];

const sessions: TrainingSession[] = [
  { session_id: 10, sport_id: 1, sport_name: "Football", coach_id: 1, coach_name: "Coach A", facility_id: 1, facility_name: "Pitch", session_date: "2026-12-10", session_time: "09:00", duration: 60 },
  { session_id: 11, sport_id: 3, sport_name: "Tennis", coach_id: 2, coach_name: "Coach B", facility_id: 2, facility_name: "Court", session_date: "2026-12-11", session_time: "10:00", duration: 60 },
];

const attendance: Attendance[] = [
  { attendance_id: 1, member_id: 1, member_name: "Aarav Mehta", session_id: 10, session_label: "Morning", attendance_date: "2026-12-10", status: "present", check_in_time: "09:00", remarks: null },
  { attendance_id: 2, member_id: 1, member_name: "Aarav Mehta", session_id: 11, session_label: "Court session", attendance_date: "2026-12-11", status: "late", check_in_time: "10:08", remarks: null },
  { attendance_id: 3, member_id: 2, member_name: "Diya Sharma", session_id: 11, session_label: "Court session", attendance_date: "2026-12-11", status: "present", check_in_time: "10:00", remarks: null },
];

const memberMemberships: MemberMembership[] = [
  { record_id: 1, member_id: 1, member_name: "Aarav Mehta", membership_id: 1, plan_name: "Bronze", joining_date: "2026-09-01", expiry_date: "2026-10-01", amount: 10, status: "expired" },
  { record_id: 2, member_id: 1, member_name: "Aarav Mehta", membership_id: 2, plan_name: "Silver", joining_date: "2026-12-01", expiry_date: "2026-12-31", amount: 25, status: "active" },
  { record_id: 3, member_id: 2, member_name: "Diya Sharma", membership_id: 3, plan_name: "Gold", joining_date: "2026-12-05", expiry_date: "2027-01-04", amount: 50, status: "pending" },
];

describe("member directory relationships", () => {
  it("derives sports from the member’s recorded attendance and linked sessions", () => {
    const index = buildMemberDirectoryIndex(attendance, sessions, memberMemberships);
    expect(index.sportsByMember.get(1)).toEqual(["Football", "Tennis"]);
    expect(index.sportsByMember.get(3)).toBeUndefined();
  });

  it("uses the latest membership record without losing its history", () => {
    const index = buildMemberDirectoryIndex(attendance, sessions, memberMemberships);
    expect(index.latestMembershipByMember.get(1)?.plan_name).toBe("Silver");
    expect(index.membershipsByMember.get(1)).toHaveLength(2);
  });

  it("filters by search, recorded sport, and current membership status, then sorts", () => {
    const index = buildMemberDirectoryIndex(attendance, sessions, memberMemberships);
    const result = filterAndSortMembers(members, index, {
      query: "a",
      sport: "Tennis",
      membershipStatus: "active",
      sort: "name-asc",
    });
    expect(result.map(({ member_id }) => member_id)).toEqual([1]);
  });

  it("keeps a member with no membership when that filter is selected", () => {
    const index = buildMemberDirectoryIndex(attendance, sessions, memberMemberships);
    const result = filterAndSortMembers(members, index, {
      query: "",
      sport: "all",
      membershipStatus: "none",
      sort: "member-id",
    });
    expect(result.map(({ member_id }) => member_id)).toEqual([3]);
  });
});
