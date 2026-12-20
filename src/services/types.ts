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

export interface LoginInput {
  username: string;
  password: string;
}

export interface SignupInput {
  username: string;
  email: string;
  name: string;
  password: string;
}

export interface SessionFilters {
  q?: string;
  sport?: string;
  week?: string | null;
}

export interface AttendanceFilters {
  q?: string;
  status?: string;
  week?: string | null;
}

export type PaymentAction = "approve" | "reject";

export interface DataService {
  login(input: LoginInput): Promise<AuthUser>;
  signup(input: SignupInput): Promise<AuthUser>;
  googleLogin(idToken: string): Promise<AuthUser>;
  restoreSession(): Promise<AuthUser | null>;
  logout(): Promise<void>;

  getDashboard(user: AuthUser): Promise<DashboardData>;

  listSports(q?: string): Promise<Sport[]>;
  listCoaches(q?: string): Promise<Coach[]>;
  listStaff(q?: string): Promise<Staff[]>;
  listMembers(q?: string, user?: AuthUser): Promise<MemberRecord[]>;
  listMemberships(q?: string, user?: AuthUser): Promise<Membership[]>;
  listMemberMemberships(
    q?: string,
    user?: AuthUser,
  ): Promise<MemberMembership[]>;
  listPayments(q?: string, user?: AuthUser): Promise<Payment[]>;
  listFacilities(q?: string): Promise<Facility[]>;
  listEquipment(q?: string): Promise<Equipment[]>;
  listSessions(filters?: SessionFilters): Promise<TrainingSession[]>;
  listAttendance(filters?: AttendanceFilters): Promise<Attendance[]>;
  listSessionEnrollments(q?: string): Promise<SessionEnrollment[]>;
  listTournaments(q?: string): Promise<Tournament[]>;
  listTournamentRegistrations(q?: string): Promise<TournamentRegistration[]>;

  checkout(
    planSlug: string,
    input: CheckoutInput,
    user: AuthUser,
  ): Promise<CheckoutResult>;
  getReceipt(receiptNo: string, user: AuthUser): Promise<ReceiptData>;
  updatePaymentStatus(
    paymentId: number,
    action: PaymentAction,
    user: AuthUser,
  ): Promise<Payment>;

  createSession(
    input: CreateSessionInput,
    user: AuthUser,
  ): Promise<TrainingSession>;
  updateSession(
    sessionId: number,
    input: CreateSessionInput,
    user: AuthUser,
  ): Promise<TrainingSession>;
  deleteSession(sessionId: number, user: AuthUser): Promise<void>;

  createAttendance(
    input: CreateAttendanceInput,
    user: AuthUser,
  ): Promise<Attendance>;
  updateAttendance(
    attendanceId: number,
    input: CreateAttendanceInput,
    user: AuthUser,
  ): Promise<Attendance>;
  deleteAttendance(attendanceId: number, user: AuthUser): Promise<void>;
}
