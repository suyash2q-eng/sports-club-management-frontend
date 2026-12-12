import type {
  Attendance,
  Member,
  MemberMembership,
  TrainingSession,
} from "@/types";

export type MemberMembershipFilter =
  | "all"
  | "active"
  | "pending"
  | "expired"
  | "none";
export type MemberSort = "name-asc" | "name-desc" | "member-id";

export interface MemberDirectoryIndex {
  sportsByMember: Map<number, string[]>;
  membershipsByMember: Map<number, MemberMembership[]>;
  latestMembershipByMember: Map<number, MemberMembership>;
}

export interface MemberDirectoryFilters {
  query: string;
  sport: string;
  membershipStatus: MemberMembershipFilter;
  sort: MemberSort;
}

export function buildMemberDirectoryIndex(
  attendance: Attendance[],
  sessions: TrainingSession[],
  memberships: MemberMembership[],
): MemberDirectoryIndex {
  const sessionsById = new Map(
    sessions.map((session) => [session.session_id, session]),
  );
  const sportsByMember = new Map<number, Set<string>>();
  for (const record of attendance) {
    const session = sessionsById.get(record.session_id);
    if (!session) continue;
    const sports = sportsByMember.get(record.member_id) ?? new Set<string>();
    sports.add(session.sport_name);
    sportsByMember.set(record.member_id, sports);
  }

  const membershipsByMember = new Map<number, MemberMembership[]>();
  for (const membership of memberships) {
    const records = membershipsByMember.get(membership.member_id) ?? [];
    records.push(membership);
    membershipsByMember.set(membership.member_id, records);
  }

  const latestMembershipByMember = new Map<number, MemberMembership>();
  for (const [memberId, records] of membershipsByMember) {
    const latest = records.toSorted(
      (a, b) =>
        b.joining_date.localeCompare(a.joining_date) || b.record_id - a.record_id,
    )[0];
    if (latest) latestMembershipByMember.set(memberId, latest);
  }

  return {
    sportsByMember: new Map(
      [...sportsByMember].map(([memberId, sports]) => [
        memberId,
        [...sports].toSorted((a, b) => a.localeCompare(b)),
      ]),
    ),
    membershipsByMember,
    latestMembershipByMember,
  };
}

export function filterAndSortMembers(
  members: Member[],
  index: MemberDirectoryIndex,
  filters: MemberDirectoryFilters,
): Member[] {
  const query = filters.query.trim().toLocaleLowerCase();
  return members
    .filter((member) => {
      const matchesSearch =
        !query ||
        `${member.name} ${member.email ?? ""} ${member.phone} ${member.address}`
          .toLocaleLowerCase()
          .includes(query);
      const sports = index.sportsByMember.get(member.member_id) ?? [];
      const matchesSport = filters.sport === "all" || sports.includes(filters.sport);
      const latestMembership = index.latestMembershipByMember.get(member.member_id);
      const matchesMembership =
        filters.membershipStatus === "all" ||
        (filters.membershipStatus === "none"
          ? !latestMembership
          : latestMembership?.status === filters.membershipStatus);
      return matchesSearch && matchesSport && matchesMembership;
    })
    .toSorted((a, b) => {
      if (filters.sort === "member-id") return a.member_id - b.member_id;
      const byName = a.name.localeCompare(b.name);
      return filters.sort === "name-desc" ? -byName : byName;
    });
}
