export type Role = "staff" | "member";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  name: string;
  role: Role;
  isStaff: boolean;
  isSuperuser: boolean;
}

export interface Sport {
  sport_id: number;
  sport_name: string;
  sport_type: string;
  fees: number;
  duration: number;
  description: string | null;
  category: string;
}

export interface Coach {
  coach_id: number;
  name: string;
  age: number;
  gender: string;
  phone: string;
  sport_id: number;
  sport_name: string;
  experience: number;
  is_demo?: boolean;
}

export interface Staff {
  staff_id: number;
  name: string;
  gender: string;
  phone: string;
  email: string | null;
  role: string;
  salary: number;
}

export interface Member {
  member_id: number;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string | null;
  address: string;
}

export interface MemberSummary {
  name: string;
  sports: string[];
}

export type MemberRecord = Member | MemberSummary;

export interface Membership {
  membership_id: number;
  plan_name: string;
  duration: number;
  fees: number;
  start_date: string | null;
  end_date: string | null;
  status: string | null;
}

export interface MemberMembership {
  record_id: number;
  member_id: number;
  member_name: string;
  membership_id: number;
  plan_name: string;
  joining_date: string;
  expiry_date: string;
  amount: number;
  status: string | null;
}

export type PaymentStatus = "pending" | "paid" | "completed" | "failed";
export type PaymentMode = "UPI" | "Cash";

export interface Payment {
  payment_id: number;
  member_id: number;
  member_name: string;
  amount: number;
  payment_date: string;
  payment_mode: PaymentMode | string;
  payment_status: PaymentStatus | string | null;
  receipt_no: string;
}

export interface Facility {
  facility_id: number;
  facility_name: string;
  location: string;
  capacity: number;
  sport_id: number;
  sport_name: string;
  opening_time: string;
  closing_time: string;
}

export interface Equipment {
  equipment_id: number;
  equipment_name: string;
  sport_id: number;
  sport_name: string;
  quantity: number;
  price: number;
  equipment_condition: string | null;
  purchase_date: string | null;
}

export interface TrainingSession {
  session_id: number;
  sport_id: number;
  sport_name: string;
  coach_id: number;
  coach_name: string;
  facility_id: number;
  facility_name: string;
  session_date: string;
  session_time: string;
  duration: number;
}

export type AttendanceStatus = "present" | "late" | "absent";

export interface Attendance {
  attendance_id: number;
  member_id: number;
  member_name: string;
  session_id: number;
  session_label: string;
  attendance_date: string;
  status: AttendanceStatus | string;
  check_in_time: string | null;
  remarks: string | null;
}

export interface SessionEnrollment {
  enrollment_id: number;
  member_id: number;
  member_name: string;
  session_id: number;
  session_label: string;
  enrollment_date: string;
  status: string | null;
  fee: number;
  payment_status: string | null;
}

export interface Tournament {
  tournament_id: number;
  tournament_name: string;
  sport_id: number;
  sport_name: string;
  venue: string;
  start_date: string;
  end_date: string;
  entry_fee: number;
}

export interface TournamentRegistration {
  registration_id: number;
  member_id: number;
  member_name: string;
  tournament_id: number;
  tournament_name: string;
  registration_date: string;
  team_name: string | null;
  payment_status: string | null;
  result: string | null;
}

export interface MembershipPlan {
  slug: "bronze" | "silver" | "gold";
  name: string;
  badge: string;
  price: number;
  displayPrice: string;
  duration: number;
  summary: string;
  perks: string[];
}

export interface CheckoutInput {
  name: string;
  phone: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  address: string;
  paymentMode: PaymentMode;
  utr: string;
}

export interface CheckoutResult {
  receiptNo: string;
  paymentId: number;
  status: PaymentStatus;
}

export interface CreateSessionInput {
  sport_id: number;
  coach_id: number;
  facility_id: number;
  session_date: string;
  session_time: string;
  duration: number;
}

export interface CreateAttendanceInput {
  member_id: number;
  session_id: number;
  attendance_date: string;
  status: AttendanceStatus;
  check_in_time: string | null;
  remarks: string | null;
}

export interface DashboardCounts {
  members: number;
  coaches: number;
  staff: number;
  sports: number;
  sessions: number;
  tournaments: number;
  payments: number;
}

export interface DashboardData {
  counts: DashboardCounts;
  totalRevenue: number;
  upcomingSessions: TrainingSession[];
  recentPayments: Payment[];
  myPayments: Payment[];
  mySubscriptions: MemberMembership[];
}

export interface ReceiptData {
  payment: Payment;
  subscription: MemberMembership | null;
}
