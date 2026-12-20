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
import { getPlan } from "@/config/plans";
import { ApiError } from "@/services/errors";
import type {
  AttendanceFilters,
  DataService,
  LoginInput,
  PaymentAction,
  SessionFilters,
  SignupInput,
} from "@/services/types";
import { addDays, toISODate } from "@/lib/dates";
import {
  clearSession,
  loadDb,
  loginDemo,
  readMyReceipts,
  rememberReceipt,
  signupDemo,
  updateDb,
} from "./db";

function assertStaff(user: AuthUser | undefined): asserts user is AuthUser {
  if (!user) throw new ApiError("Sign in to continue.", 401);
  if (!user.isStaff && !user.isSuperuser) {
    throw new ApiError("Staff access is required for this section.", 403);
  }
}

function memberEmailFor(user: AuthUser): string {
  return user.email
    ? user.email.slice(0, 50)
    : `${user.username.slice(0, 37)}@member.local`;
}

function textMatch(value: string | null | undefined, needle: string): boolean {
  return (value || "").toLowerCase().includes(needle);
}

function numericId(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0)
    throw new ApiError("A valid selection is required.");
  return parsed;
}

function isIsoDate(value: string): boolean {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(new Date(`${value}T00:00:00`).getTime())
  );
}

function isTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value);
}

function randomReceipt(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  return `RCPT-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
}

function validateSession(input: CreateSessionInput) {
  const db = loadDb();
  const sport = db.sports.find(
    (item) => item.sport_id === numericId(input.sport_id),
  );
  const coach = db.coaches.find(
    (item) => item.coach_id === numericId(input.coach_id),
  );
  const facility = db.facilities.find(
    (item) => item.facility_id === numericId(input.facility_id),
  );
  if (!sport || !coach || !facility)
    throw new ApiError("Select a valid sport, coach, and facility.");
  if (coach.sport_id !== sport.sport_id)
    throw new ApiError("The selected coach does not lead this sport.");
  if (facility.sport_id !== sport.sport_id)
    throw new ApiError("The selected facility is not set up for this sport.");
  if (!isIsoDate(input.session_date))
    throw new ApiError("Choose a valid session date.");
  if (!isTime(input.session_time))
    throw new ApiError("Choose a valid start time.");
  if (
    !Number.isInteger(input.duration) ||
    input.duration < 15 ||
    input.duration > 300
  ) {
    throw new ApiError("Duration must be between 15 and 300 minutes.");
  }
  return { sport, coach, facility };
}

function validateAttendance(input: CreateAttendanceInput) {
  const db = loadDb();
  const member = db.members.find(
    (item) => item.member_id === numericId(input.member_id),
  );
  const session = db.trainingSessions.find(
    (item) => item.session_id === numericId(input.session_id),
  );
  if (!member) throw new ApiError("Select a valid member.");
  if (!session) throw new ApiError("Select a valid training session.");
  if (!isIsoDate(input.attendance_date))
    throw new ApiError("Choose a valid attendance date.");
  if (!["present", "late", "absent"].includes(input.status))
    throw new ApiError("Select a valid attendance status.");
  if (input.check_in_time && !isTime(input.check_in_time))
    throw new ApiError("Enter a valid check-in time.");
  if ((input.remarks || "").length > 100)
    throw new ApiError("Remarks must be 100 characters or fewer.");
  return { member, session };
}

export const mockService: DataService = {
  async login(input: LoginInput) {
    return loginDemo(input.username, input.password);
  },

  async signup(input: SignupInput) {
    return signupDemo(input);
  },

  async googleLogin() {
    throw new ApiError("Google sign-in is available in API mode.", 400);
  },

  async restoreSession() {
    return null;
  },

  async logout() {
    clearSession();
  },

  async getDashboard(user: AuthUser): Promise<DashboardData> {
    const db = loadDb();
    const email = memberEmailFor(user);
    const isStaff = user.isStaff || user.isSuperuser;
    const upcomingSessions = db.trainingSessions
      .filter((session) => session.session_date >= toISODate(new Date()))
      .sort((a, b) =>
        `${a.session_date}${a.session_time}`.localeCompare(
          `${b.session_date}${b.session_time}`,
        ),
      )
      .slice(0, 5);
    const revenue = db.payments
      .filter((payment) =>
        ["paid", "completed"].includes(payment.payment_status || ""),
      )
      .reduce((total, payment) => total + payment.amount, 0);

    return {
      counts: {
        members: db.members.length,
        coaches: db.coaches.length,
        staff: db.staff.length,
        sports: db.sports.length,
        sessions: db.trainingSessions.length,
        tournaments: db.tournaments.length,
        payments: db.payments.length,
      },
      totalRevenue: revenue,
      upcomingSessions,
      recentPayments: isStaff
        ? [...db.payments]
            .sort((a, b) =>
              `${b.payment_date}${b.payment_id}`.localeCompare(
                `${a.payment_date}${a.payment_id}`,
              ),
            )
            .slice(0, 5)
        : [],
      myPayments: isStaff
        ? []
        : db.payments
            .filter(
              (payment) =>
                db.members.find(
                  (member) => member.member_id === payment.member_id,
                )?.email === email,
            )
            .sort((a, b) =>
              `${b.payment_date}${b.payment_id}`.localeCompare(
                `${a.payment_date}${a.payment_id}`,
              ),
            )
            .slice(0, 5),
      mySubscriptions: isStaff
        ? []
        : db.memberMemberships
            .filter(
              (record) =>
                db.members.find(
                  (member) => member.member_id === record.member_id,
                )?.email === email,
            )
            .sort((a, b) =>
              `${b.joining_date}${b.record_id}`.localeCompare(
                `${a.joining_date}${a.record_id}`,
              ),
            )
            .slice(0, 3),
    };
  },

  async listSports(q = ""): Promise<Sport[]> {
    const needle = q.trim().toLowerCase();
    return loadDb()
      .sports.filter(
        (sport) =>
          !needle ||
          textMatch(sport.sport_name, needle) ||
          textMatch(sport.category, needle),
      )
      .sort((a, b) => a.sport_name.localeCompare(b.sport_name));
  },

  async listCoaches(q = ""): Promise<Coach[]> {
    const needle = q.trim().toLowerCase();
    return loadDb()
      .coaches.filter(
        (coach) =>
          !needle ||
          textMatch(coach.name, needle) ||
          textMatch(coach.sport_name, needle),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  async listStaff(q = ""): Promise<Staff[]> {
    const needle = q.trim().toLowerCase();
    return loadDb()
      .staff.filter(
        (person) =>
          !needle ||
          textMatch(person.name, needle) ||
          textMatch(person.role, needle),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  async listMembers(q = "", user?: AuthUser): Promise<MemberRecord[]> {
    if (!user) throw new ApiError("Sign in to continue.", 401);
    const needle = q.trim().toLowerCase();
    const db = loadDb();
    const isStaff = user.isStaff || user.isSuperuser;

    if (isStaff) {
      return db.members
        .filter(
          (member) =>
            !needle ||
            textMatch(member.name, needle) ||
            textMatch(member.email, needle) ||
            textMatch(member.phone, needle),
        )
        .sort((a, b) => a.name.localeCompare(b.name));
    }

    return db.members
      .map((member) => {
        const sports = new Set(
          db.sessionEnrollments
            .filter((record) => record.member_id === member.member_id)
            .map((record) =>
              db.trainingSessions.find(
                (session) => session.session_id === record.session_id,
              )?.sport_name,
            )
            .filter((sport): sport is string => Boolean(sport)),
        );
        return { name: member.name, sports: [...sports].sort() };
      })
      .filter(
        (member) =>
          !needle ||
          textMatch(member.name, needle) ||
          member.sports.some((sport) => textMatch(sport, needle)),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  async listMemberships(q = "", user?: AuthUser): Promise<Membership[]> {
    assertStaff(user);
    const needle = q.trim().toLowerCase();
    return loadDb()
      .memberships.filter(
        (plan) => !needle || textMatch(plan.plan_name, needle),
      )
      .sort((a, b) => a.plan_name.localeCompare(b.plan_name));
  },

  async listMemberMemberships(
    q = "",
    user?: AuthUser,
  ): Promise<MemberMembership[]> {
    assertStaff(user);
    const needle = q.trim().toLowerCase();
    return loadDb()
      .memberMemberships.filter(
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

  async listPayments(q = "", user?: AuthUser): Promise<Payment[]> {
    assertStaff(user);
    const needle = q.trim().toLowerCase();
    return loadDb()
      .payments.filter(
        (payment) =>
          !needle ||
          textMatch(payment.member_name, needle) ||
          textMatch(payment.receipt_no, needle) ||
          textMatch(payment.payment_mode, needle),
      )
      .sort((a, b) =>
        `${b.payment_date}${b.payment_id}`.localeCompare(
          `${a.payment_date}${a.payment_id}`,
        ),
      );
  },

  async listFacilities(q = ""): Promise<Facility[]> {
    const needle = q.trim().toLowerCase();
    return loadDb()
      .facilities.filter(
        (facility) =>
          !needle ||
          textMatch(facility.facility_name, needle) ||
          textMatch(facility.location, needle),
      )
      .sort((a, b) => a.facility_name.localeCompare(b.facility_name));
  },

  async listEquipment(q = ""): Promise<Equipment[]> {
    const needle = q.trim().toLowerCase();
    return loadDb()
      .equipment.filter(
        (item) =>
          !needle ||
          textMatch(item.equipment_name, needle) ||
          textMatch(item.sport_name, needle),
      )
      .sort((a, b) => a.equipment_name.localeCompare(b.equipment_name));
  },

  async listSessions(filters: SessionFilters = {}): Promise<TrainingSession[]> {
    const needle = (filters.q || "").trim().toLowerCase();
    const sportFilter =
      filters.sport && /^\d+$/.test(filters.sport)
        ? Number(filters.sport)
        : null;
    return loadDb()
      .trainingSessions.filter(
        (session) =>
          (!needle ||
            textMatch(session.sport_name, needle) ||
            textMatch(session.coach_name, needle) ||
            textMatch(session.facility_name, needle)) &&
          (!sportFilter || session.sport_id === sportFilter),
      )
      .sort((a, b) =>
        `${a.session_date}${a.session_time}`.localeCompare(
          `${b.session_date}${b.session_time}`,
        ),
      );
  },

  async listAttendance(filters: AttendanceFilters = {}): Promise<Attendance[]> {
    const needle = (filters.q || "").trim().toLowerCase();
    const status = (filters.status || "").trim().toLowerCase();
    const db = loadDb();
    return db.attendance
      .filter((record) => {
        const session = db.trainingSessions.find(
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
    return loadDb()
      .sessionEnrollments.filter(
        (record) =>
          !needle ||
          textMatch(record.member_name, needle) ||
          textMatch(record.session_label, needle),
      )
      .sort((a, b) => b.enrollment_date.localeCompare(a.enrollment_date));
  },

  async listTournaments(q = ""): Promise<Tournament[]> {
    const needle = q.trim().toLowerCase();
    return loadDb()
      .tournaments.filter(
        (tournament) =>
          !needle ||
          textMatch(tournament.tournament_name, needle) ||
          textMatch(tournament.venue, needle),
      )
      .sort((a, b) => b.start_date.localeCompare(a.start_date));
  },

  async listTournamentRegistrations(q = ""): Promise<TournamentRegistration[]> {
    const needle = q.trim().toLowerCase();
    return loadDb()
      .tournamentRegistrations.filter(
        (record) =>
          !needle ||
          textMatch(record.member_name, needle) ||
          textMatch(record.tournament_name, needle),
      )
      .sort((a, b) => b.registration_date.localeCompare(a.registration_date));
  },

  async checkout(
    planSlug: string,
    input: CheckoutInput,
    user: AuthUser,
  ): Promise<CheckoutResult> {
    const plan = getPlan(planSlug.toLowerCase());
    if (!plan) throw new ApiError("Membership plan not found.", 404);
    if (!user) throw new ApiError("Sign in to continue.", 401);

    const name = input.name.trim();
    const phone = input.phone.trim();
    const address = input.address.trim();
    const utr = input.utr.replace(/\s+/g, "").toUpperCase();
    if (!name || name.length > 50)
      throw new ApiError("Enter your full name (max 50 characters).");
    if (phone.length < 7 || phone.length > 15)
      throw new ApiError("Enter a valid phone number (7–15 characters).");
    if (!Number.isInteger(input.age) || input.age < 5 || input.age > 110) {
      throw new ApiError("Age must be between 5 and 110.");
    }
    if (!["Male", "Female", "Other"].includes(input.gender))
      throw new ApiError("Select a valid gender.");
    if (!address || address.length > 100)
      throw new ApiError("Enter your address (max 100 characters).");
    if (!["UPI", "Cash"].includes(input.paymentMode))
      throw new ApiError("Choose a valid payment method.");
    if (input.paymentMode === "UPI" && !/^[A-Z0-9]{8,24}$/.test(utr)) {
      throw new ApiError(
        "Enter the 8–24 character UPI UTR / Transaction ID after scanning the QR.",
      );
    }

    const email = memberEmailFor(user);
    const result: { value: CheckoutResult | null } = { value: null };

    updateDb((db) => {
      const existing = db.members.find((member) => member.email === email);
      const conflict = db.members.find(
        (member) =>
          member.phone === phone && member.member_id !== existing?.member_id,
      );
      if (conflict)
        throw new ApiError(
          "This phone number is already registered to another member.",
        );

      let member: Member;
      if (existing) {
        existing.name = name;
        existing.age = input.age;
        existing.gender = input.gender;
        existing.phone = phone;
        existing.address = address;
        member = existing;
      } else {
        member = {
          member_id:
            Math.max(0, ...db.members.map((entry) => entry.member_id)) + 1,
          name,
          age: input.age,
          gender: input.gender,
          phone,
          email,
          address,
        };
        db.members.push(member);
      }

      let membership = db.memberships.find(
        (entry) => entry.plan_name === plan.name,
      );
      if (!membership) {
        membership = {
          membership_id:
            Math.max(0, ...db.memberships.map((entry) => entry.membership_id)) +
            1,
          plan_name: plan.name,
          duration: plan.duration,
          fees: plan.price,
          start_date: null,
          end_date: null,
          status: "active",
        };
        db.memberships.push(membership);
      } else {
        membership.duration = plan.duration;
        membership.fees = plan.price;
        membership.status = "active";
      }

      const receiptNo =
        input.paymentMode === "UPI" ? `UTR-${utr}` : randomReceipt();
      if (db.payments.some((payment) => payment.receipt_no === receiptNo)) {
        throw new ApiError(
          "This UTR / Transaction ID has already been submitted.",
          409,
        );
      }

      const today = toISODate(new Date());
      db.memberMemberships.push({
        record_id:
          Math.max(0, ...db.memberMemberships.map((entry) => entry.record_id)) +
          1,
        member_id: member.member_id,
        member_name: member.name,
        membership_id: membership.membership_id,
        plan_name: membership.plan_name,
        joining_date: today,
        expiry_date: toISODate(addDays(new Date(), plan.duration)),
        amount: plan.price,
        status: "pending",
      });

      const payment: Payment = {
        payment_id:
          Math.max(0, ...db.payments.map((entry) => entry.payment_id)) + 1,
        member_id: member.member_id,
        member_name: member.name,
        amount: plan.price,
        payment_date: today,
        payment_mode: input.paymentMode,
        payment_status: "pending",
        receipt_no: receiptNo,
      };
      db.payments.push(payment);
      result.value = {
        receiptNo,
        paymentId: payment.payment_id,
        status: "pending",
      };
    });

    const checkoutResult = result.value;
    if (!checkoutResult)
      throw new ApiError("Could not process checkout. Please try again.");
    rememberReceipt(checkoutResult.receiptNo);
    return checkoutResult;
  },

  async getReceipt(receiptNo: string, user: AuthUser): Promise<ReceiptData> {
    const db = loadDb();
    const payment = db.payments.find((entry) => entry.receipt_no === receiptNo);
    if (!payment) throw new ApiError("Receipt not found.", 404);
    const member = db.members.find(
      (entry) => entry.member_id === payment.member_id,
    );
    const isStaff = user.isStaff || user.isSuperuser;
    const ownsReceipt =
      member?.email === memberEmailFor(user) ||
      readMyReceipts().includes(receiptNo);
    if (!isStaff && !ownsReceipt)
      throw new ApiError("You do not have access to this receipt.", 403);
    const subscription =
      db.memberMemberships
        .filter(
          (record) =>
            record.member_id === payment.member_id &&
            record.joining_date === payment.payment_date &&
            record.amount === payment.amount,
        )
        .sort((a, b) => b.record_id - a.record_id)[0] || null;
    return { payment, subscription };
  },

  async updatePaymentStatus(
    paymentId: number,
    action: PaymentAction,
    user: AuthUser,
  ): Promise<Payment> {
    assertStaff(user);
    if (!["approve", "reject"].includes(action))
      throw new ApiError("Choose approve or reject.");
    let updated: Payment | null = null;
    updateDb((db) => {
      const payment = db.payments.find(
        (entry) => entry.payment_id === paymentId,
      );
      if (!payment) throw new ApiError("Payment not found.", 404);
      payment.payment_status = action === "approve" ? "paid" : "failed";
      const membershipStatus = action === "approve" ? "active" : "cancelled";
      for (const record of db.memberMemberships) {
        if (
          record.member_id === payment.member_id &&
          record.joining_date === payment.payment_date &&
          record.amount === payment.amount &&
          record.status === "pending"
        ) {
          record.status = membershipStatus;
        }
      }
      updated = { ...payment };
    });
    if (!updated) throw new ApiError("Payment not found.", 404);
    return updated;
  },

  async createSession(
    input: CreateSessionInput,
    user: AuthUser,
  ): Promise<TrainingSession> {
    assertStaff(user);
    const { sport, coach, facility } = validateSession(input);
    let created: TrainingSession | null = null;
    updateDb((db) => {
      created = {
        session_id:
          Math.max(0, ...db.trainingSessions.map((entry) => entry.session_id)) +
          1,
        sport_id: sport.sport_id,
        sport_name: sport.sport_name,
        coach_id: coach.coach_id,
        coach_name: coach.name,
        facility_id: facility.facility_id,
        facility_name: facility.facility_name,
        session_date: input.session_date,
        session_time: input.session_time,
        duration: input.duration,
      };
      db.trainingSessions.push(created);
    });
    if (!created) throw new ApiError("Could not create the session.");
    return created;
  },

  async updateSession(
    sessionId: number,
    input: CreateSessionInput,
    user: AuthUser,
  ): Promise<TrainingSession> {
    assertStaff(user);
    const { sport, coach, facility } = validateSession(input);
    let updated: TrainingSession | null = null;
    updateDb((db) => {
      const session = db.trainingSessions.find(
        (entry) => entry.session_id === sessionId,
      );
      if (!session) throw new ApiError("Training session not found.", 404);
      session.sport_id = sport.sport_id;
      session.sport_name = sport.sport_name;
      session.coach_id = coach.coach_id;
      session.coach_name = coach.name;
      session.facility_id = facility.facility_id;
      session.facility_name = facility.facility_name;
      session.session_date = input.session_date;
      session.session_time = input.session_time;
      session.duration = input.duration;
      updated = { ...session };
    });
    if (!updated) throw new ApiError("Training session not found.", 404);
    return updated;
  },

  async deleteSession(sessionId: number, user: AuthUser): Promise<void> {
    assertStaff(user);
    updateDb((db) => {
      const exists = db.trainingSessions.some(
        (entry) => entry.session_id === sessionId,
      );
      if (!exists) throw new ApiError("Training session not found.", 404);
      db.trainingSessions = db.trainingSessions.filter(
        (entry) => entry.session_id !== sessionId,
      );
      db.attendance = db.attendance.filter(
        (entry) => entry.session_id !== sessionId,
      );
      db.sessionEnrollments = db.sessionEnrollments.filter(
        (entry) => entry.session_id !== sessionId,
      );
    });
  },

  async createAttendance(
    input: CreateAttendanceInput,
    user: AuthUser,
  ): Promise<Attendance> {
    assertStaff(user);
    const { member, session } = validateAttendance(input);
    let created: Attendance | null = null;
    updateDb((db) => {
      created = {
        attendance_id:
          Math.max(0, ...db.attendance.map((entry) => entry.attendance_id)) + 1,
        member_id: member.member_id,
        member_name: member.name,
        session_id: session.session_id,
        session_label: `${session.sport_name} on ${session.session_date}`,
        attendance_date: input.attendance_date,
        status: input.status,
        check_in_time: input.check_in_time,
        remarks: input.remarks?.trim() || null,
      };
      db.attendance.push(created);
    });
    if (!created) throw new ApiError("Could not mark attendance.");
    return created;
  },

  async updateAttendance(
    attendanceId: number,
    input: CreateAttendanceInput,
    user: AuthUser,
  ): Promise<Attendance> {
    assertStaff(user);
    const { member, session } = validateAttendance(input);
    let updated: Attendance | null = null;
    updateDb((db) => {
      const record = db.attendance.find(
        (entry) => entry.attendance_id === attendanceId,
      );
      if (!record) throw new ApiError("Attendance record not found.", 404);
      record.member_id = member.member_id;
      record.member_name = member.name;
      record.session_id = session.session_id;
      record.session_label = `${session.sport_name} on ${session.session_date}`;
      record.attendance_date = input.attendance_date;
      record.status = input.status;
      record.check_in_time = input.check_in_time;
      record.remarks = input.remarks?.trim() || null;
      updated = { ...record };
    });
    if (!updated) throw new ApiError("Attendance record not found.", 404);
    return updated;
  },

  async deleteAttendance(attendanceId: number, user: AuthUser): Promise<void> {
    assertStaff(user);
    updateDb((db) => {
      const exists = db.attendance.some(
        (entry) => entry.attendance_id === attendanceId,
      );
      if (!exists) throw new ApiError("Attendance record not found.", 404);
      db.attendance = db.attendance.filter(
        (entry) => entry.attendance_id !== attendanceId,
      );
    });
  },
};
