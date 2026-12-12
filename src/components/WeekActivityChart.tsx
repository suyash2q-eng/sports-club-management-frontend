import type { CSSProperties } from "react";
import { formatDayNumber, formatWeekday } from "@/lib/dates";

export function WeekActivityChart({
  days,
  counts,
  label,
  currentDay,
}: {
  days: string[];
  counts: number[];
  label: string;
  currentDay?: string;
}) {
  const maximum = Math.max(1, ...counts);
  return (
    <figure className="week-activity-chart">
      <figcaption>{label}</figcaption>
      <div className="week-activity-bars">
        {days.map((day, index) => {
          const count = counts[index] || 0;
          const style = { "--activity-scale": `${count ? Math.max(.08, count / maximum) : .02}` } as CSSProperties;
          return (
            <div className={`week-activity-day${day === currentDay ? " is-current" : ""}`} key={day} aria-label={`${formatWeekday(day)} ${formatDayNumber(day)}, ${count} ${count === 1 ? "record" : "records"}`}>
              <strong>{count}</strong>
              <span className="week-activity-track"><i style={style} /></span>
              <small>{formatWeekday(day)} {formatDayNumber(day)}</small>
            </div>
          );
        })}
      </div>
    </figure>
  );
}
