export type StatusTone = "success" | "warning" | "danger" | "neutral" | "info";

const toneByStatus: Record<string, StatusTone> = {
  active: "success",
  paid: "success",
  completed: "success",
  confirmed: "success",
  present: "success",
  excellent: "success",
  gold: "warning",
  pending: "warning",
  reserved: "warning",
  late: "warning",
  fair: "warning",
  expired: "danger",
  cancelled: "danger",
  failed: "danger",
  absent: "danger",
  rejected: "danger",
  poor: "danger",
  silver: "info",
  bronze: "neutral",
};

export function statusTone(status: string | null | undefined): StatusTone {
  return toneByStatus[(status || "").toLowerCase()] || "neutral";
}
