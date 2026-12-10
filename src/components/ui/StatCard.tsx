import { cn } from "@/lib/utils";

export function StatCard({
  icon,
  value,
  label,
  tone = 1,
}: {
  icon: string;
  value: string | number;
  label: string;
  tone?: 1 | 2 | 3 | 4 | 5 | 6;
}) {
  return (
    <div className="stat-card">
      <div className={cn("stat-icon", `i-${tone}`)}>
        <i className={icon} aria-hidden="true" />
      </div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
