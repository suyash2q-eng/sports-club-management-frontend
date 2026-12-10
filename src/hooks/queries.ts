import { useQuery } from "@tanstack/react-query";
import { dataService } from "@/services";
import { useAuth } from "@/features/auth/AuthContext";
import type { AttendanceFilters, SessionFilters } from "@/services/types";

export const queryKeys = {
  dashboard: (userId?: number) => ["dashboard", userId] as const,
  sports: (q: string) => ["sports", q] as const,
  coaches: (q: string) => ["coaches", q] as const,
  staff: (q: string) => ["staff", q] as const,
  members: (q: string) => ["members", q] as const,
  memberships: (q: string) => ["memberships", q] as const,
  memberMemberships: (q: string) => ["member-memberships", q] as const,
  payments: (q: string) => ["payments", q] as const,
  facilities: (q: string) => ["facilities", q] as const,
  equipment: (q: string) => ["equipment", q] as const,
  sessions: (filters: SessionFilters) => ["sessions", filters] as const,
  attendance: (filters: AttendanceFilters) => ["attendance", filters] as const,
  enrollments: (q: string) => ["session-enrollments", q] as const,
  tournaments: (q: string) => ["tournaments", q] as const,
  registrations: (q: string) => ["tournament-registrations", q] as const,
};

export function useDashboardQuery() {
  const { user } = useAuth();
  return useQuery({
    queryKey: queryKeys.dashboard(user?.id),
    queryFn: () => dataService.getDashboard(user!),
    enabled: Boolean(user),
  });
}

export function useSportsQuery(q = "") {
  return useQuery({
    queryKey: queryKeys.sports(q),
    queryFn: () => dataService.listSports(q),
  });
}

export function useCoachesQuery(q = "") {
  return useQuery({
    queryKey: queryKeys.coaches(q),
    queryFn: () => dataService.listCoaches(q),
  });
}

export function useStaffQuery(q = "") {
  return useQuery({
    queryKey: queryKeys.staff(q),
    queryFn: () => dataService.listStaff(q),
  });
}

export function useMembersQuery(q = "") {
  const { user, isStaff } = useAuth();
  return useQuery({
    queryKey: queryKeys.members(q),
    queryFn: () => dataService.listMembers(q, user ?? undefined),
    enabled: isStaff,
  });
}

export function useMembershipsQuery(q = "") {
  const { user, isStaff } = useAuth();
  return useQuery({
    queryKey: queryKeys.memberships(q),
    queryFn: () => dataService.listMemberships(q, user ?? undefined),
    enabled: isStaff,
  });
}

export function useMemberMembershipsQuery(q = "") {
  const { user, isStaff } = useAuth();
  return useQuery({
    queryKey: queryKeys.memberMemberships(q),
    queryFn: () => dataService.listMemberMemberships(q, user ?? undefined),
    enabled: isStaff,
  });
}

export function usePaymentsQuery(q = "") {
  const { user, isStaff } = useAuth();
  return useQuery({
    queryKey: queryKeys.payments(q),
    queryFn: () => dataService.listPayments(q, user ?? undefined),
    enabled: isStaff,
  });
}

export function useFacilitiesQuery(q = "") {
  return useQuery({
    queryKey: queryKeys.facilities(q),
    queryFn: () => dataService.listFacilities(q),
  });
}

export function useEquipmentQuery(q = "") {
  return useQuery({
    queryKey: queryKeys.equipment(q),
    queryFn: () => dataService.listEquipment(q),
  });
}

export function useSessionsQuery(filters: SessionFilters = {}) {
  return useQuery({
    queryKey: queryKeys.sessions(filters),
    queryFn: () => dataService.listSessions(filters),
  });
}

export function useAttendanceQuery(filters: AttendanceFilters = {}) {
  return useQuery({
    queryKey: queryKeys.attendance(filters),
    queryFn: () => dataService.listAttendance(filters),
  });
}

export function useEnrollmentsQuery(q = "") {
  return useQuery({
    queryKey: queryKeys.enrollments(q),
    queryFn: () => dataService.listSessionEnrollments(q),
  });
}

export function useTournamentsQuery(q = "") {
  return useQuery({
    queryKey: queryKeys.tournaments(q),
    queryFn: () => dataService.listTournaments(q),
  });
}

export function useRegistrationsQuery(q = "") {
  return useQuery({
    queryKey: queryKeys.registrations(q),
    queryFn: () => dataService.listTournamentRegistrations(q),
  });
}
