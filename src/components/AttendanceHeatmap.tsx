import type { Attendance } from "@/types";
import { formatDayNumber, formatWeekday } from "@/lib/dates";

export function AttendanceHeatmap({ days, records }: { days: string[]; records: Attendance[] }) {
  return (
    <figure className="attendance-heatmap">
      <figcaption>
        <span>WEEKLY PARTICIPATION</span>
        <small>Each cell is derived from visible attendance records.</small>
      </figcaption>
      <div className="attendance-heat-legend" aria-hidden="true">
        <span><i className="is-present" /> Present</span>
        <span><i className="is-late" /> Late</span>
        <span><i className="is-absent" /> Absent</span>
      </div>
      <div className="attendance-heatmap-grid">
        {days.map((day) => {
          const rows = records.filter((record) => record.attendance_date === day);
          const present = rows.filter((record) => record.status.toLowerCase() === "present").length;
          const late = rows.filter((record) => record.status.toLowerCase() === "late").length;
          const absent = rows.filter((record) => record.status.toLowerCase() === "absent").length;
          const total = rows.length || 1;
          return (
            <div className={`attendance-heat-cell${rows.length ? " has-records" : ""}`} role="group" key={day} aria-label={`${formatWeekday(day)} ${formatDayNumber(day)}: ${present} present, ${late} late, ${absent} absent`}>
              <span>{formatWeekday(day)}</span>
              <strong>{rows.length}</strong>
              <small>{formatDayNumber(day)}</small>
              <div className="attendance-heat-track" aria-hidden="true">
                <i className="is-present" style={{ width: `${(present / total) * 100}%` }} />
                <i className="is-late" style={{ width: `${(late / total) * 100}%` }} />
                <i className="is-absent" style={{ width: `${(absent / total) * 100}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </figure>
  );
}
