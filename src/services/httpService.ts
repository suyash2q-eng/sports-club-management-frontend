import type {
  Attendance,
  AuthUser,
  CheckoutInput,
  CheckoutResult,
  Coach,
  CreateAttendanceInput,
  CreateSessionInput,
  DashboardData,
  Equipment,
  Facility,
  Member,
  MemberRecord,
  MemberSummary,
  MemberMembership,
  Membership,
  Payment,
  ReceiptData,
  SessionEnrollment,
  Sport,
  Staff,
  Tournament,
  TournamentRegistration,
  TrainingSession,
} from "@/types";
import { endpoint } from "@/config/endpoints";
import { ApiError } from "./errors";
import type {
  AttendanceFilters,
  DataService,
  LoginInput,
  PaymentAction,
  SessionFilters,
  SignupInput,
} from "./types";
import {
  clearAccessToken,
  refreshAccessToken,
  request,
  requestCollection,
  setAccessToken,
  setCsrfToken,
} from "./httpClient";

type Raw = Record<string, unknown>;

function str(value: unknown, fallback = ""): string {
  return typeof value === "string"
    ? value
    : value == null
      ? fallback
      : String(value);
}
function num(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}
function nullableStr(value: unknown): string | null {
  return value == null || value === "" ? null : String(value);
}
function clock(value: unknown): string {
  return str(value).slice(0, 5);
}

interface TokenAuthResponse {
  access: string;
  csrfToken?: string;
  user: AuthUser;
}

async function establishApiSession(path: string, body: unknown): Promise<AuthUser> {
  const result = await request<TokenAuthResponse>(path, {
    method: "POST",
    body,
    retryAuth: false,
  });
  setAccessToken(result.access);
  setCsrfToken(result.csrfToken || null);
  return result.user;
}

function textMatch(value: unknown, needle: string): boolean {
  return str(value).toLowerCase().includes(needle);
}

function mapSport(raw: Raw): Sport {
  return {
    sport_id: num(raw.sport_id),
    sport_name: str(raw.sport_name),
    sport_type: str(raw.sport_type),
    fees: num(raw.fees),
    duration: num(raw.duration),
    description: nullableStr(raw.description),
    category: str(raw.category),
  };
}
function mapCoach(raw: Raw): Coach {
  return {
    coach_id: num(raw.coach_id),
    name: str(raw.name),
    age: num(raw.age),
    gender: str(raw.gender),
    phone: str(raw.phone),
    sport_id: num(raw.sport),
    sport_name: str(raw.sport_name),
    experience: num(raw.experience),
  };
}
function mapStaff(raw: Raw): Staff {
  return {
    staff_id: num(raw.staff_id),
    name: str(raw.name),
    gender: str(raw.gender),
    phone: str(raw.phone),
    email: nullableStr(raw.email),
    role: str(raw.role),
    salary: num(raw.salary),
  };
}
function mapMember(raw: Raw): Member {
  return {
    member_id: num(raw.member_id),
    name: str(raw.name),
    age: num(raw.age),
    gender: str(raw.gender),
    phone: str(raw.phone),
    email: nullableStr(raw.email),
    address: str(raw.address),
  };
}
function mapMemberSummary(raw: Raw): MemberSummary {
  return {
    name: str(raw.name),
    sports: Array.isArray(raw.sports)
      ? raw.sports.filter((sport): sport is string => typeof sport === "string")
      : [],
  };
}
function mapMembership(raw: Raw): Membership {
  return {
    membership_id: num(raw.membership_id),
    plan_name: str(raw.plan_name),
    duration: num(raw.duration),
    fees: num(raw.fees),
    start_date: nullableStr(raw.start_date),
    end_date: nullableStr(raw.end_date),
    status: nullableStr(raw.status),
  };
}
function mapMemberMembership(raw: Raw): MemberMembership {
  return {
    record_id: num(raw.record_id),
    member_id: num(raw.member),
    member_name: str(raw.member_name),
    membership_id: num(raw.membership),
    plan_name: str(raw.plan_name),
    joining_date: str(raw.joining_date),
    expiry_date: str(raw.expiry_date),
    amount: num(raw.amount),
    status: nullableStr(raw.status),
  };
}
function mapPayment(raw: Raw): Payment {
  return {
    payment_id: num(raw.payment_id),
    member_id: num(raw.member),
    member_name: str(raw.member_name),
    amount: num(raw.amount),
    payment_date: str(raw.payment_date),
    payment_mode: str(raw.payment_mode),
    payment_status: nullableStr(raw.payment_status),
    receipt_no: str(raw.receipt_no),
  };
}
function mapFacility(raw: Raw): Facility {
  return {
    facility_id: num(raw.facility_id),
    facility_name: str(raw.facility_name),
    location: str(raw.location),
    capacity: num(raw.capacity),
    sport_id: num(raw.sport),
    sport_name: str(raw.sport_name),
    opening_time: clock(raw.opening_time),
    closing_time: clock(raw.closing_time),
  };
}
function mapEquipment(raw: Raw): Equipment {
  return {
    equipment_id: num(raw.equipment_id),
    equipment_name: str(raw.equipment_name),
    sport_id: num(raw.sport),
    sport_name: str(raw.sport_name),
    quantity: num(raw.quantity),
    price: num(raw.price),
    equipment_condition: nullableStr(raw.equipment_condition),
    purchase_date: nullableStr(raw.purchase_date),
  };
}
function mapSession(raw: Raw): TrainingSession {
  return {
    session_id: num(raw.session_id),
    sport_id: num(raw.sport),
    sport_name: str(raw.sport_name),
    coach_id: num(raw.coach),
    coach_name: str(raw.coach_name),
    facility_id: num(raw.facility),
    facility_name: str(raw.facility_name),
    session_date: str(raw.session_date),
    session_time: clock(raw.session_time),
    duration: num(raw.duration),
  };
}
function mapAttendance(raw: Raw): Attendance {
  return {
    attendance_id: num(raw.attendance_id),
    member_id: num(raw.member),
    member_name: str(raw.member_name),
    session_id: num(raw.session),
    session_label: str(raw.session_label),
    attendance_date: str(raw.attendance_date),
    status: str(raw.status),
    check_in_time: raw.check_in_time ? clock(raw.check_in_time) : null,
    remarks: nullableStr(raw.remarks),
  };
}
function mapEnrollment(raw: Raw): SessionEnrollment {
  return {
    enrollment_id: num(raw.enrollment_id),
    member_id: num(raw.member),
    member_name: str(raw.member_name),
    session_id: num(raw.session),
    session_label: str(raw.session_label),
    enrollment_date: str(raw.enrollment_date),
    status: nullableStr(raw.status),
    fee: num(raw.fee),
    payment_status: nullableStr(raw.payment_status),
  };
}
function mapTournament(raw: Raw): Tournament {
  return {
    tournament_id: num(raw.tournament_id),
    tournament_name: str(raw.tournament_name),
    sport_id: num(raw.sport),
    sport_name: str(raw.sport_name),
    venue: str(raw.venue),
    start_date: str(raw.start_date),
    end_date: str(raw.end_date),
    entry_fee: num(raw.entry_fee),
  };
}
function mapRegistration(raw: Raw): TournamentRegistration {
  return {
    registration_id: num(raw.registration_id),
    member_id: num(raw.member),
    member_name: str(raw.member_name),
    tournament_id: num(raw.tournament),
    tournament_name: str(raw.tournament_name),
    registration_date: str(raw.registration_date),
    team_name: nullableStr(raw.team_name),
    payment_status: nullableStr(raw.payment_status),
    result: nullableStr(raw.result),
  };
}

async function fetchAll<T>(
  path: string,
  mapper: (raw: Raw) => T,
): Promise<T[]> {
  const rows = await requestCollection<Raw>(path);
  return rows.map(mapper);
}

async function fetchPayments(): Promise<Payment[]> {
  return (await fetchAll(endpoint.payments, mapPayment)).sort((a, b) =>
    `${b.payment_date}${b.payment_id}`.localeCompare(
      `${a.payment_date}${a.payment_id}`,
    ),
  );
}

async function fetchSessions(
  filters: SessionFilters = {},
): Promise<TrainingSession[]> {
  const sessions = await fetchAll(endpoint.trainingSessions, mapSession);
  const needle = (filters.q || "").trim().toLowerCase();
  const sport =
    filters.sport && /^\d+$/.test(filters.sport) ? Number(filters.sport) : null;
  return sessions
    .filter(
      (session) =>
        (!needle ||
          textMatch(session.sport_name, needle) ||
          textMatch(session.coach_name, needle) ||
          textMatch(session.facility_name, needle)) &&
        (!sport || session.sport_id === sport),
    )
    .sort((a, b) =>
      `${a.session_date}${a.session_time}`.localeCompare(
        `${b.session_date}${b.session_time}`,
      ),
    );
}

export const httpService: DataService = {
  async login(input: LoginInput): Promise<AuthUser> {
    return establishApiSession(endpoint.auth.login, input);
  },

  async signup(input: SignupInput): Promise<AuthUser> {
    return establishApiSession(endpoint.auth.signup, input);
  },

  async googleLogin(idToken: string): Promise<AuthUser> {
    return establishApiSession(endpoint.auth.google, { id_token: idToken });
  },

  async restoreSession(): Promise<AuthUser | null> {
    if (!(await refreshAccessToken())) {
      clearAccessToken();
      return null;
    }
    try {
      return await request<AuthUser>(endpoint.auth.me, { retryAuth: false });
    } catch {
      clearAccessToken();
      return null;
    }
  },

  async logout(): Promise<void> {
    try {
      await request<void>(endpoint.auth.logout, {
        method: "POST",
        body: {},
        retryAuth: false,
      });
    } finally {
      clearAccessToken();
    }
  },

  async getDashboard(user: AuthUser): Promise<DashboardData> {
    const raw = await request<Raw>(endpoint.dashboard);
    const countsRaw = (raw.counts || {}) as Raw;
    const sessions = await fetchAll(endpoint.trainingSessions, mapSession);
    const upcomingIds = Array.isArray(raw.upcoming_session_ids)
      ? raw.upcoming_session_ids.map(num)
      : [];
    const upcomingSessions = upcomingIds
      .map((id) => sessions.find((session) => session.session_id === id))
      .filter((session): session is TrainingSession => Boolean(session))
      .slice(0, 5);
    const payments =
      user.isStaff || user.isSuperuser ? await fetchPayments() : [];
    const myPayments = Array.isArray(raw.my_payments)
      ? (raw.my_payments as Raw[]).map(mapPayment)
      : [];
    const mySubscriptions = Array.isArray(raw.my_subscriptions)
      ? (raw.my_subscriptions as Raw[]).map(mapMemberMembership)
      : [];
    return {
      counts: {
        members: num(countsRaw.members),
        coaches: num(countsRaw.coaches),
        staff: num(countsRaw.staff),
        sports: num(countsRaw.sports),
        sessions: num(countsRaw.sessions),
        tournaments: num(countsRaw.tournaments),
        payments: num(countsRaw.payments),
      },
      totalRevenue: num(raw.total_revenue),
      upcomingSessions,
      recentPayments: (user.isStaff || user.isSuperuser
        ? payments
        : myPayments
      ).slice(0, 5),
      myPayments,
      mySubscriptions,
    };
  },

  async listSports(q = ""): Promise<Sport[]> {
    const needle = q.trim().toLowerCase();
    return (await fetchAll(endpoint.sports, mapSport))
      .filter(
        (sport) =>
          !needle ||
          textMatch(sport.sport_name, needle) ||
          textMatch(sport.category, needle),
      )
      .sort((a, b) => a.sport_name.localeCompare(b.sport_name));
  },

  async listCoaches(q = ""): Promise<Coach[]> {
    const needle = q.trim().toLowerCase();
    return (await fetchAll(endpoint.coaches, mapCoach))
      .filter(
        (coach) =>
          !needle ||
          textMatch(coach.name, needle) ||
          textMatch(coach.sport_name, needle),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  async listStaff(q = ""): Promise<Staff[]> {
    const needle = q.trim().toLowerCase();
    return (await fetchAll(endpoint.staff, mapStaff))
      .filter(
        (person) =>
          !needle ||
          textMatch(person.name, needle) ||
          textMatch(person.role, needle),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  async listMembers(q = "", user?: AuthUser): Promise<MemberRecord[]> {
    const needle = q.trim().toLowerCase();
    if (user?.isStaff || user?.isSuperuser) {
      return (await fetchAll(endpoint.members, mapMember))
        .filter(
          (member) =>
            !needle ||
            textMatch(member.name, needle) ||
            textMatch(member.email, needle) ||
            textMatch(member.phone, needle),
        )
        .sort((a, b) => a.name.localeCompare(b.name));
    }
    return (await fetchAll(endpoint.members, mapMemberSummary))
      .filter(
        (member) =>
          !needle ||
          textMatch(member.name, needle) ||
          member.sports.some((sport) => textMatch(sport, needle)),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  async listMemberships(q = ""): Promise<Membership[]> {
    const needle = q.trim().toLowerCase();
    return (await fetchAll(endpoint.memberships, mapMembership))
      .filter((plan) => !needle || textMatch(plan.plan_name, needle))
      .sort((a, b) => a.plan_name.localeCompare(b.plan_name));
  },

  async listMemberMemberships(q = ""): Promise<MemberMembership[]> {
    const needle = q.trim().toLowerCase();
    return (await fetchAll(endpoint.memberMemberships, mapMemberMembership))
      .filter(
        (record) =>
          !needle ||
          textMatch(record.member_name, needle) ||
          textMatch(record.plan_name, needle),
      )
      .sort((a, b) =>
        `${b.joining_date}${b.record_id}`.localeCompare(
          `${a.joining_date}${a.record_id}`,
        ),
      );
  },

  async listPayments(q = ""): Promise<Payment[]> {
    const needle = q.trim().toLowerCase();
    return (await fetchPayments()).filter(
      (payment) =>
        !needle ||
        textMatch(payment.member_name, needle) ||
        textMatch(payment.receipt_no, needle) ||
        textMatch(payment.payment_mode, needle),
    );
  },

  async listFacilities(q = ""): Promise<Facility[]> {
    const needle = q.trim().toLowerCase();
    return (await fetchAll(endpoint.facilities, mapFacility))
      .filter(
        (facility) =>
          !needle ||
          textMatch(facility.facility_name, needle) ||
          textMatch(facility.location, needle),
      )
      .sort((a, b) => a.facility_name.localeCompare(b.facility_name));
  },

  async listEquipment(q = ""): Promise<Equipment[]> {
    const needle = q.trim().toLowerCase();
    return (await fetchAll(endpoint.equipment, mapEquipment))
      .filter(
        (item) =>
          !needle ||
          textMatch(item.equipment_name, needle) ||
          textMatch(item.sport_name, needle),
      )
      .sort((a, b) => a.equipment_name.localeCompare(b.equipment_name));
  },

  listSessions(filters: SessionFilters = {}): Promise<TrainingSession[]> {
    return fetchSessions(filters);
  },

  async listAttendance(filters: AttendanceFilters = {}): Promise<Attendance[]> {
    const needle = (filters.q || "").trim().toLowerCase();
    const status = (filters.status || "").trim().toLowerCase();
    const records = await fetchAll(endpoint.attendance, mapAttendance);
    const sessions = await fetchAll(endpoint.trainingSessions, mapSession);
    return records
      .filter((record) => {
        const session = sessions.find(
          (item) => item.session_id === record.session_id,
        );
        return (
          (!needle ||
            textMatch(record.member_name, needle) ||
            textMatch(record.status, needle) ||
            textMatch(session?.sport_name, needle)) &&
          (!["present", "late", "absent"].includes(status) ||
            record.status.toLowerCase() === status)
        );
      })
      .sort((a, b) =>
        `${b.attendance_date}${b.attendance_id}`.localeCompare(
          `${a.attendance_date}${a.attendance_id}`,
        ),
      );
  },

  async listSessionEnrollments(q = ""): Promise<SessionEnrollment[]> {
    const needle = q.trim().toLowerCase();
    return (await fetchAll(endpoint.sessionEnrollments, mapEnrollment))
      .filter(
        (record) =>
          !needle ||
          textMatch(record.member_name, needle) ||
          textMatch(record.session_label, needle),
      )
      .sort((a, b) => b.enrollment_date.localeCompare(a.enrollment_date));
  },

  async listTournaments(q = ""): Promise<Tournament[]> {
    const needle = q.trim().toLowerCase();
    return (await fetchAll(endpoint.tournaments, mapTournament))
      .filter(
        (tournament) =>
          !needle ||
          textMatch(tournament.tournament_name, needle) ||
          textMatch(tournament.venue, needle),
      )
      .sort((a, b) => b.start_date.localeCompare(a.start_date));
  },

  async listTournamentRegistrations(q = ""): Promise<TournamentRegistration[]> {
    const needle = q.trim().toLowerCase();
    return (await fetchAll(endpoint.tournamentRegistrations, mapRegistration))
      .filter(
        (record) =>
          !needle ||
          textMatch(record.member_name, needle) ||
          textMatch(record.tournament_name, needle),
      )
      .sort((a, b) => b.registration_date.localeCompare(a.registration_date));
  },

  async checkout(
    _planSlug: string,
    _input: CheckoutInput,
    _user: AuthUser,
  ): Promise<CheckoutResult> {
    throw new ApiError(
      "UPI checkout is only wired to the seed demo in this build. Connect a JSON checkout endpoint before enabling API mode.",
      501,
    );
  },

  async getReceipt(_receiptNo: string, _user: AuthUser): Promise<ReceiptData> {
    throw new ApiError(
      "Receipts are rendered by Django in API mode. Seed mode provides the demo receipt.",
      501,
    );
  },

  async updatePaymentStatus(
    paymentId: number,
    action: PaymentAction,
  ): Promise<Payment> {
    const form = new URLSearchParams({ action });
    await request(endpoint.paymentStatus(paymentId), { method: "POST", form });
    const payments = await fetchPayments();
    const updated = payments.find(
      (payment) => payment.payment_id === paymentId,
    );
    if (!updated) throw new ApiError("Payment not found.", 404);
    return updated;
  },

  async createSession(input: CreateSessionInput): Promise<TrainingSession> {
    const raw = await request<Raw>(endpoint.trainingSessions, {
      method: "POST",
      body: {
        sport: input.sport_id,
        coach: input.coach_id,
        facility: input.facility_id,
        session_date: input.session_date,
        session_time: input.session_time,
        duration: input.duration,
      },
    });
    return mapSession(raw);
  },

  async updateSession(
    sessionId: number,
    input: CreateSessionInput,
  ): Promise<TrainingSession> {
    const raw = await request<Raw>(
      `${endpoint.trainingSessions}${sessionId}/`,
      {
        method: "PATCH",
        body: {
          sport: input.sport_id,
          coach: input.coach_id,
          facility: input.facility_id,
          session_date: input.session_date,
          session_time: input.session_time,
          duration: input.duration,
        },
      },
    );
    return mapSession(raw);
  },

  async deleteSession(sessionId: number): Promise<void> {
    await request<void>(`${endpoint.trainingSessions}${sessionId}/`, {
      method: "DELETE",
    });
  },

  async createAttendance(input: CreateAttendanceInput): Promise<Attendance> {
    const raw = await request<Raw>(endpoint.attendance, {
      method: "POST",
      body: {
        member: input.member_id,
        session: input.session_id,
        attendance_date: input.attendance_date,
        status: input.status,
        check_in_time: input.check_in_time,
        remarks: input.remarks,
      },
    });
    return mapAttendance(raw);
  },

  async updateAttendance(
    attendanceId: number,
    input: CreateAttendanceInput,
  ): Promise<Attendance> {
    const raw = await request<Raw>(`${endpoint.attendance}${attendanceId}/`, {
      method: "PATCH",
      body: {
        member: input.member_id,
        session: input.session_id,
        attendance_date: input.attendance_date,
        status: input.status,
        check_in_time: input.check_in_time,
        remarks: input.remarks,
      },
    });
    return mapAttendance(raw);
  },

  async deleteAttendance(attendanceId: number): Promise<void> {
    await request<void>(`${endpoint.attendance}${attendanceId}/`, {
      method: "DELETE",
    });
  },
};
