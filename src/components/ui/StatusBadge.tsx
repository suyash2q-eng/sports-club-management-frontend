import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { statusTone, type StatusTone } from "@/lib/status";

const toneClass: Record<StatusTone, string> = {
  success: "pill-green",
  warning: "pill-orange",
  danger: "pill-red",
  info: "pill-blue",
  neutral: "pill-grey",
};

export function StatusBadge({
  status,
  children,
  className,
}: {
  status?: string | null;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("pill", toneClass[statusTone(status)], className)}>
      {children || status || "unknown"}
    </span>
  );
}
