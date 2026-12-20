import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Modal } from "@/components/ui/Modal";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AttendanceHeatmap } from "@/components/AttendanceHeatmap";
import { WeekActivityChart } from "@/components/WeekActivityChart";
import { SportDiagram } from "@/components/SportDiagram";
import { useToast } from "@/components/ui/ToastProvider";
import { useAuth } from "@/features/auth/AuthContext";
import {
  useAttendanceQuery,
  useCoachesQuery,
  useFacilitiesQuery,
  useMembersQuery,
  useSessionsQuery,
  useSportsQuery,
} from "@/hooks/queries";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { dataService, errorMessage } from "@/services";
import {
  addDays,
  addMinutesToTime,
  formatDate,
  formatDayNumber,
  formatShortDate,
  formatTime,
  formatTimeRange,
  formatWeekday,
  getWeekWindow,
  parseTimeToMinutes,
  startOfWeek,
  toISODate,
} from "@/lib/dates";
import {
  buildTimetableDays,
  colorForSport,
  nowMarker,
  timetableBounds,
  timetableGeometry,
  type TimedItem,
} from "@/lib/timetable";
import { initials } from "@/lib/dates";
import { getDailySessionCounts } from "./dashboardMetrics";
import type {
  Attendance,
  AttendanceStatus,
  CreateAttendanceInput,
  CreateSessionInput,
  TrainingSession,
} from "@/types";
import { useSearchParams } from "react-router-dom";

type SchedulePageKey = "sessions" | "attendance";
type SessionFormValue = CreateSessionInput;

function WeekControls({
  weekStart,
  weekEnd,
  weekValue,
  onWeekChange,
}: {
  weekStart: string;
  weekEnd: string;
  weekValue: string;
  onWeekChange: (value: string) => void;
}) {
  const shift = (weeks: number) =>
    onWeekChange(
      toISODate(addDays(new Date(`${weekValue}T12:00:00`), weeks * 7)),
    );
  return (
    <div className="d-flex align-items-center gap-2 flex-wrap">
      <div className="gantt-nav">
        <button
          className="gantt-nav-btn"
          type="button"
          onClick={() => onWeekChange(toISODate(new Date()))}
        >
          Today
        </button>
        <button
          className="gantt-nav-btn"
          type="button"
          onClick={() => shift(-1)}
          aria-label="Previous week"
        >
          <i className="bi bi-chevron-left" />
        </button>
        <button
          className="gantt-nav-btn"
          type="button"
          onClick={() => shift(1)}
          aria-label="Next week"
        >
          <i className="bi bi-chevron-right" />
        </button>
        <span className="gantt-range">
          {formatShortDate(weekStart)} – {formatDate(weekEnd)}
        </span>
      </div>
      <label className="tt-jump">
        <span className="visually-hidden">Jump to a week</span>
        <input
          type="date"
          value={weekValue}
          onChange={(event) => onWeekChange(event.target.value)}
          aria-label="Jump to week"
        />
      </label>
    </div>
  );
}

function ScheduleTabs({
  view,
  onChange,
  label,
}: {
  view: "week" | "list";
  onChange: (view: "week" | "list") => void;
  label: string;
}) {
  return (
    <div className="gantt-tabs" role="tablist" aria-label={`${label} views`}>
      <button
        type="button"
        role="tab"
        aria-selected={view === "week"}
        className={`gantt-tab${view === "week" ? " active" : ""}`}
        onClick={() => onChange("week")}
      >
        <i className="bi bi-grid-3x3-gap" /> Week
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={view === "list"}
        className={`gantt-tab${view === "list" ? " active" : ""}`}
        onClick={() => onChange("list")}
      >
        <i className="bi bi-list-ul" /> List
      </button>
    </div>
  );
}

function SessionTabs({
  view,
  onChange,
}: {
  view: "week" | "agenda" | "list";
  onChange: (view: "week" | "agenda" | "list") => void;
}) {
  return (
    <div className="gantt-tabs" role="group" aria-label="Training schedule views">
      {([
        ["week", "Week", "bi-grid-3x3-gap"],
        ["agenda", "Agenda", "bi-list-task"],
        ["list", "List", "bi-list-ul"],
      ] as const).map(([value, label, icon]) => (
        <button key={value} type="button" aria-pressed={view === value} className={`gantt-tab${view === value ? " active" : ""}`} onClick={() => onChange(value)}>
          <i className={`bi ${icon}`} aria-hidden="true" /> {label}
        </button>
      ))}
    </div>
  );
}

function TimeGrid<T>({
  days,
  hours,
  items,
  todayISO,
  startHour,
  endHour,
  onCellClick,
  onEventClick,
  eventLabel,
  eventClassName,
  event,
}: {
  days: string[];
  hours: string[];
  items: TimedItem<T>[];
  todayISO: string;
  startHour: number;
  endHour: number;
  onCellClick?: (date: string, time: string) => void;
  onEventClick?: (item: T) => void;
  eventLabel?: (item: T) => string;
  event: (item: T) => ReactNode;
  eventClassName?: (item: T) => string;
}) {
  const timetable = buildTimetableDays(days, items, todayISO);
  const marker = nowMarker(todayISO, startHour, endHour);
  const headerScrollRef = useRef<HTMLDivElement>(null);
  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const syncHeaderScroll = () => {
    if (headerScrollRef.current && bodyScrollRef.current) {
      headerScrollRef.current.scrollLeft = bodyScrollRef.current.scrollLeft;
    }
  };
  return (
    <div className="tt-scroll-shell">
      <div className="tt-sticky-head" ref={headerScrollRef}>
        <div className="tt-head">
          <div className="tt-corner">
            <i className="bi bi-clock" />
            <span>IST</span>
          </div>
          {days.map((day) => (
            <div
              key={day}
              className={`tt-day-head${day === todayISO ? " is-today" : ""}`}
            >
              <span className="tt-day-name">{formatWeekday(day)}</span>
              <span className="tt-day-date">
                {formatDayNumber(day)}{" "}
                {formatDate(day, { year: undefined }).split(" ")[1]}
              </span>
              {day === todayISO ? (
                <span className="tt-today-chip">Today</span>
              ) : null}
            </div>
          ))}
        </div>
      </div>
      <div
        className="tt-scroll"
        ref={bodyScrollRef}
        onScroll={syncHeaderScroll}
        role="region"
        aria-label="Weekly timetable; scroll horizontally to view all days"
        tabIndex={0}
      >
        <div className="tt-canvas">
        <div className="tt-body">
          <div className="tt-times">
            {hours.map((hour) => (
              <div className="tt-time-label" key={hour}>
                <span>{hour}</span>
              </div>
            ))}
          </div>
          {timetable.map((day) => (
            <div
              key={day.date}
              className={`tt-day${day.isToday ? " is-today" : ""}`}
            >
              {hours.map((hour) =>
                onCellClick ? (
                  <button
                    key={hour}
                    type="button"
                    className="tt-cell is-editable"
                    onClick={() => onCellClick(day.date, hour)}
                    aria-label={`Add to schedule on ${formatDate(day.date)} at ${hour}`}
                  />
                ) : (
                  <div key={hour} className="tt-cell" />
                ),
              )}
              {day.isToday && marker ? (
                <div
                  className="tt-now"
                  style={{ top: marker.topPx }}
                  aria-hidden="true"
                >
                  <span className="tt-now-label">{marker.label}</span>
                </div>
              ) : null}
              {day.items.map((item) => {
                const geometry = timetableGeometry(
                  `${String(Math.floor(item.startMin / 60)).padStart(2, "0")}:${String(item.startMin % 60).padStart(2, "0")}`,
                  item.endMin - item.startMin,
                  startHour,
                  endHour,
                );
                const style = {
                  top: geometry.topPx,
                  height: geometry.heightPx,
                  left: `calc(${item.leftPct}% + 3px)`,
                  width: `calc(${item.widthPct}% - 6px)`,
                };
                return (
                  <div
                    key={`${day.date}-${item.startMin}-${item.lane}`}
                    role={onEventClick ? "button" : undefined}
                    tabIndex={onEventClick ? 0 : undefined}
                    aria-label={onEventClick ? eventLabel?.(item.data as T) : undefined}
                    title={eventLabel?.(item.data as T)}
                    className={
                      eventClassName
                        ? `${eventClassName(item.data as T)}${geometry.compact ? " is-compact" : ""}`
                        : `tt-event ${colorForSport((item.data as { sport_id?: number }).sport_id || 1)}${geometry.compact ? " is-compact" : ""}`
                    }
                    style={style}
                    onClick={(clickEvent) => {
                      if (!onEventClick || (clickEvent.target as HTMLElement).closest("button, a")) return;
                      onEventClick(item.data as T);
                    }}
                    onKeyDown={(keyEvent) => {
                      if (!onEventClick || keyEvent.target !== keyEvent.currentTarget) return;
                      if (keyEvent.key === "Enter" || keyEvent.key === " ") {
                        keyEvent.preventDefault();
                        onEventClick(item.data as T);
                      }
                    }}
                  >
                    {event(item.data as T)}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        </div>
      </div>
      <p className="tt-scroll-cue" aria-hidden="true">Swipe horizontally for later days <span>↔</span></p>
    </div>
  );
}

function SessionModal({
  open,
  initial,
  date,
  time,
  onClose,
  onSave,
  onDelete,
}: {
  open: boolean;
  initial: TrainingSession | null;
  date: string;
  time: string;
  onClose: () => void;
  onSave: (input: SessionFormValue) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
}) {
  const sports = useSportsQuery();
  const coaches = useCoachesQuery();
  const facilities = useFacilitiesQuery();
  const [form, setForm] = useState<SessionFormValue>(() =>
    initial
      ? {
          sport_id: initial.sport_id,
          coach_id: initial.coach_id,
          facility_id: initial.facility_id,
          session_date: initial.session_date,
          session_time: initial.session_time,
          duration: initial.duration,
        }
      : {
          sport_id: 1,
          coach_id: 1,
          facility_id: 1,
          session_date: date,
          session_time: time,
          duration: 60,
        },
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  function change<K extends keyof SessionFormValue>(
    key: K,
    value: SessionFormValue[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave(form);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }
  return (
    <Modal
      open={open}
      title={initial ? "Edit Training Session" : "New Training Session"}
      onClose={onClose}
      size="md"
      footer={
        <>
          <button
            type="button"
            className="btn btn-light rounded-pill px-3"
            onClick={onClose}
          >
            Cancel
          </button>
          <button form="session-form" type="submit" className="btn btn-accent">
            {saving ? "Saving…" : "Save Session"}
          </button>
        </>
      }
    >
      <form
        id="session-form"
        className="row g-3"
        onSubmit={(event) => void submit(event)}
      >
        {error ? (
          <div className="col-12">
            <p className="alert alert-danger py-2" role="alert">
              {error}
            </p>
          </div>
        ) : null}
        <div className="col-md-6">
          <label className="form-label small fw-semibold" htmlFor="sf-sport">
            Sport
          </label>
          <select
            id="sf-sport"
            className="form-select"
            value={form.sport_id}
            onChange={(event) => change("sport_id", Number(event.target.value))}
            required
          >
            {(sports.data || []).map((sport) => (
              <option key={sport.sport_id} value={sport.sport_id}>
                {sport.sport_name}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-semibold" htmlFor="sf-coach">
            Coach
          </label>
          <select
            id="sf-coach"
            className="form-select"
            value={form.coach_id}
            onChange={(event) => change("coach_id", Number(event.target.value))}
            required
          >
            {(coaches.data || []).map((coach) => (
              <option key={coach.coach_id} value={coach.coach_id}>
                {coach.name} ({coach.sport_name})
              </option>
            ))}
          </select>
        </div>
        <div className="col-12">
          <label className="form-label small fw-semibold" htmlFor="sf-facility">
            Facility
          </label>
          <select
            id="sf-facility"
            className="form-select"
            value={form.facility_id}
            onChange={(event) =>
              change("facility_id", Number(event.target.value))
            }
            required
          >
            {(facilities.data || []).map((facility) => (
              <option key={facility.facility_id} value={facility.facility_id}>
                {facility.facility_name} ({facility.sport_name})
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-5">
          <label className="form-label small fw-semibold" htmlFor="sf-date">
            Date
          </label>
          <input
            id="sf-date"
            className="form-control"
            type="date"
            value={form.session_date}
            onChange={(event) => change("session_date", event.target.value)}
            required
          />
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-semibold" htmlFor="sf-time">
            Start Time
          </label>
          <input
            id="sf-time"
            className="form-control"
            type="time"
            value={form.session_time}
            onChange={(event) => change("session_time", event.target.value)}
            required
          />
        </div>
        <div className="col-md-3">
          <label className="form-label small fw-semibold" htmlFor="sf-duration">
            Minutes
          </label>
          <input
            id="sf-duration"
            className="form-control"
            type="number"
            min={15}
            max={300}
            value={form.duration}
            onChange={(event) => change("duration", Number(event.target.value))}
            required
          />
        </div>
        {initial && onDelete ? (
          <div className="col-12">
            <button
              type="button"
              className="btn btn-danger-soft btn-sm rounded-pill"
              onClick={() => void onDelete(initial.session_id)}
            >
              Delete session
            </button>
          </div>
        ) : null}
      </form>
    </Modal>
  );
}

function SessionDetailModal({
  session,
  onClose,
}: {
  session: TrainingSession | null;
  onClose: () => void;
}) {
  return (
    <Modal
      open={Boolean(session)}
      title={session?.sport_name || "Training session"}
      subtitle={session ? `${formatDate(session.session_date)} / ${formatTimeRange(session.session_time, session.duration)}` : undefined}
      onClose={onClose}
      size="lg"
      footer={<button type="button" className="btn btn-accent" onClick={onClose}>Close details</button>}
    >
      {session ? (
        <div className="session-detail-sheet">
          <SportDiagram sport={{ sport_id: session.sport_id, sport_name: session.sport_name }} />
          <div className="session-detail-fields">
            <div><span>COACH</span><strong>{session.coach_name}</strong></div>
            <div><span>FACILITY</span><strong>{session.facility_name}</strong></div>
            <div><span>DURATION</span><strong>{session.duration} minutes</strong></div>
            <div><span>DATE</span><strong>{formatDate(session.session_date)}</strong></div>
            <div><span>START</span><strong>{formatTime(session.session_time)}</strong></div>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

function SessionsPage() {
  useDocumentTitle("Training Sessions");
  const { isStaff, user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const weekParam = searchParams.get("week");
  const week = getWeekWindow(weekParam);
  const [view, setView] = useState<"week" | "agenda" | "list">(() =>
    window.matchMedia("(max-width: 767px)").matches ? "agenda" : "week",
  );
  const [search, setSearch] = useState("");
  const [sportFilter, setSportFilter] = useState("");
  const querySearch = useDebouncedValue(search, 220);
  const query = useSessionsQuery({
    q: querySearch,
    sport: sportFilter,
    week: week.weekStart,
  });
  const sportsQuery = useSportsQuery();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<TrainingSession | null>(null);
  const [viewingSession, setViewingSession] = useState<TrainingSession | null>(null);
  const [createAt, setCreateAt] = useState<{
    date: string;
    time: string;
  } | null>(null);
  const sessions = query.data || [];
  const matchingSessions = sessions.filter(
    (session) =>
      (!sportFilter || session.sport_id === Number(sportFilter)) &&
      (!querySearch ||
        `${session.sport_name} ${session.coach_name} ${session.facility_name}`
          .toLowerCase()
          .includes(querySearch.toLowerCase())),
  );
  const weekSessions = matchingSessions.filter((session) =>
    week.days.includes(session.session_date),
  );
  const weekActivity = getDailySessionCounts(weekSessions, week.days);
  const totalMinutes = weekSessions.reduce(
    (sum, session) => sum + session.duration,
    0,
  );
  const bounds = timetableBounds(weekSessions);
  const items: TimedItem<TrainingSession>[] = weekSessions.map((session) => ({
    date: session.session_date,
    startMin: parseTimeToMinutes(session.session_time),
    endMin: parseTimeToMinutes(session.session_time) + session.duration,
    data: session,
  }));
  const updateWeek = (value: string) =>
    setSearchParams((current) => {
      current.set(
        "week",
        toISODate(startOfWeek(new Date(`${value}T12:00:00`))),
      );
      return current;
    });

  async function saveSession(input: SessionFormValue) {
    if (!user) return;
    if (editing)
      await dataService.updateSession(editing.session_id, input, user);
    else await dataService.createSession(input, user);
    await queryClient.invalidateQueries({ queryKey: ["sessions"] });
    setEditing(null);
    setCreateAt(null);
    notify(
      editing ? "Training session updated." : "Training session created.",
      "success",
    );
  }
  async function deleteSession(id: number) {
    if (
      !user ||
      !window.confirm(
        "Delete this training session and its attendance records?",
      )
    )
      return;
    await dataService.deleteSession(id, user);
    await queryClient.invalidateQueries({ queryKey: ["sessions"] });
    await queryClient.invalidateQueries({ queryKey: ["attendance"] });
    setEditing(null);
    notify("Training session deleted.", "success");
  }

  if (query.isLoading)
    return <LoadingState label="Loading the weekly schedule…" />;
  if (query.isError)
    return (
      <ErrorState
        message="We couldn’t load the training schedule."
        onRetry={() => void query.refetch()}
      />
    );
  return (
    <>
      <div className="tt-strip">
        <div className="tt-strip-card">
          <span className="tt-strip-icon">
            <i className="bi bi-calendar2-week" />
          </span>
          <div>
            <div className="tt-strip-value">{weekSessions.length}</div>
            <div className="tt-strip-label">Sessions this week</div>
          </div>
        </div>
        <div className="tt-strip-card is-blue">
          <span className="tt-strip-icon">
            <i className="bi bi-stopwatch" />
          </span>
          <div>
            <div className="tt-strip-value">
              {(totalMinutes / 60).toFixed(1)}
              <span className="fs-6">h</span>
            </div>
            <div className="tt-strip-label">Training time</div>
          </div>
        </div>
        <div className="tt-strip-card is-purple">
          <span className="tt-strip-icon">
            <i className="bi bi-person-badge" />
          </span>
          <div>
            <div className="tt-strip-value">
              {new Set(weekSessions.map((session) => session.coach_id)).size}
            </div>
            <div className="tt-strip-label">Coaches on duty</div>
          </div>
        </div>
        <div className="tt-strip-card is-amber">
          <span className="tt-strip-icon">
            <i className="bi bi-dribbble" />
          </span>
          <div>
            <div className="tt-strip-value">
              {new Set(weekSessions.map((session) => session.sport_id)).size}
            </div>
            <div className="tt-strip-label">Sports scheduled</div>
          </div>
        </div>
      </div>
      <WeekActivityChart
        days={week.days}
        counts={weekActivity}
        label="Sessions scheduled across the selected week"
        currentDay={week.today}
      />
      <section className="panel tt-calendar-panel">
        <div className="tt-toolbar">
          <div className="d-flex align-items-center gap-3 flex-wrap">
            <SessionTabs view={view} onChange={setView} />
            <WeekControls
              weekStart={week.weekStart}
              weekEnd={week.weekEnd}
              weekValue={week.weekStart}
              onWeekChange={updateWeek}
            />
          </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <select
              className="form-select form-select-sm rounded-pill"
              value={sportFilter}
              onChange={(event) => setSportFilter(event.target.value)}
              aria-label="Filter by sport"
            >
              <option value="">All sports</option>
              {(sportsQuery.data || []).map((sport) => (
                <option key={sport.sport_id} value={sport.sport_id}>
                  {sport.sport_name}
                </option>
              ))}
            </select>
            <input
              className="form-control form-control-sm rounded-pill"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search sessions…"
              aria-label="Search sessions"
            />
            <span className="result-count">
              {weekSessions.length} this week · {matchingSessions.length} total
            </span>
            {isStaff ? (
              <>
                <span className="tt-edit-chip">
                  <i className="bi bi-pencil-square" /> Staff edit mode
                </span>
                <button
                  type="button"
                  className="btn btn-accent py-2 px-3"
                  onClick={() =>
                    setCreateAt({ date: week.weekStart, time: "17:00" })
                  }
                >
                  <i className="bi bi-plus-lg" /> New Session
                </button>
              </>
            ) : null}
          </div>
        </div>
        <div className="tt-legend">
          {Array.from(
            new Map(
              weekSessions.map((session) => [session.sport_id, session]),
            ).values(),
          ).map((session) => (
            <span key={session.sport_id} className="tt-legend-item">
              <span
                className={`tt-legend-dot ${colorForSport(session.sport_id)}`}
              />
              {session.sport_name}
            </span>
          ))}
          {!weekSessions.length ? (
            <span className="tt-legend-item">
              <i className="bi bi-calendar-x" /> No sessions scheduled this
              week.
            </span>
          ) : null}
          <span className="tt-legend-hint ms-auto">
            {isStaff ? (
              <>
                <i className="bi bi-lightbulb" /> Click an empty slot to add a
                session · click a session block to edit
              </>
            ) : (
              <>
                <i className="bi bi-info-circle" /> Weekly training timetable ·{" "}
                {String(bounds.startHour).padStart(2, "0")}:00–
                {String(bounds.endHour).padStart(2, "0")}:00
              </>
            )}
          </span>
        </div>
        {view === "week" ? (
          weekSessions.length ? (
            <TimeGrid
              days={week.days}
              hours={bounds.hours}
              items={items}
              todayISO={week.today}
              startHour={bounds.startHour}
              endHour={bounds.endHour}
              onCellClick={
                isStaff
                  ? (date, time) => setCreateAt({ date, time })
                  : undefined
              }
              onEventClick={(item) => {
                if (isStaff) setEditing(item as TrainingSession);
                else setViewingSession(item as TrainingSession);
              }}
              eventLabel={(item) =>
                `${item.sport_name}, ${item.coach_name}, ${item.facility_name}, ${formatDate(item.session_date)} at ${formatTimeRange(item.session_time, item.duration)}`
              }
              event={(item) => (
                <>
                  <span className="tt-event-time">
                    <span>
                      {item.session_time}–
                      {addMinutesToTime(item.session_time, item.duration)}
                    </span>
                    <span>{item.duration}m</span>
                  </span>
                  <span className="tt-event-title">{item.sport_name}</span>
                  <span className="tt-event-meta">
                    <span>
                      <i className="bi bi-person-fill" />
                      {item.coach_name}
                    </span>
                    <span>
                      <i className="bi bi-geo-alt-fill" />
                      {item.facility_name}
                    </span>
                  </span>
                </>
              )}
            />
          ) : (
            <div className="tt-empty-week">
              <i className="bi bi-calendar2-week" />
              <strong>No training sessions this week</strong>
              <span>
                {isStaff
                  ? "Use “New Session” or switch weeks to schedule training."
                  : "Switch weeks to see the training calendar."}
              </span>
            </div>
          )
        ) : view === "agenda" ? (
          <div className="session-agenda">
            {week.days.map((day) => {
              const daySessions = weekSessions.filter((session) => session.session_date === day);
              if (!daySessions.length) return null;
              return (
                <section className="session-agenda-day" key={day}>
                  <header><span>{formatDate(day, { weekday: "long", day: "2-digit", month: "short" })}</span><strong>{daySessions.length} sessions</strong></header>
                  {daySessions.toSorted((a, b) => a.session_time.localeCompare(b.session_time)).map((session) => (
                    <button type="button" className="session-agenda-item" key={session.session_id} onClick={() => isStaff ? setEditing(session) : setViewingSession(session)}>
                      <time>{formatTimeRange(session.session_time, session.duration)}</time>
                      <span className="session-agenda-sport">{session.sport_name}</span>
                      <span className="session-agenda-details"><strong>{session.coach_name}</strong><small>{session.facility_name}</small></span>
                      <i className="bi bi-arrow-up-right" aria-hidden="true" />
                    </button>
                  ))}
                </section>
              );
            })}
            {!weekSessions.length ? <EmptyState title="No training sessions this week" description="Switch weeks or clear the current filters to review other dates." /> : null}
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Sport</th>
                  <th>Coach</th>
                  <th>Facility</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Duration</th>
                  {isStaff ? <th>Action</th> : null}
                </tr>
              </thead>
              <tbody>
                {matchingSessions.map((session) => (
                  <tr key={session.session_id}>
                    <td>
                      <StatusBadge status="warning">
                        {session.sport_name}
                      </StatusBadge>
                    </td>
                    <td>
                      <strong>{session.coach_name}</strong>
                    </td>
                    <td>{session.facility_name}</td>
                    <td>{formatDate(session.session_date)}</td>
                    <td>{formatTime(session.session_time, false)}</td>
                    <td>{session.duration} min</td>
                    {isStaff ? (
                      <td>
                        <button
                          className="btn btn-sm btn-outline-success rounded-pill px-3"
                          type="button"
                          onClick={() => setEditing(session)}
                        >
                          Edit
                        </button>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
            {!matchingSessions.length ? (
              <EmptyState
                title="No sessions found"
                description="Try another search or week."
              />
            ) : null}
          </div>
        )}
      </section>
      <SessionModal
        key={editing?.session_id ?? `${createAt?.date}-${createAt?.time}`}
        open={Boolean(editing || createAt)}
        initial={editing}
        date={createAt?.date || week.weekStart}
        time={createAt?.time || "17:00"}
        onClose={() => {
          setEditing(null);
          setCreateAt(null);
        }}
        onSave={saveSession}
        onDelete={editing ? deleteSession : undefined}
      />
      {!isStaff ? (
        <SessionDetailModal session={viewingSession} onClose={() => setViewingSession(null)} />
      ) : null}
    </>
  );
}

interface AttendanceEvent {
  session: TrainingSession;
  records: Attendance[];
  total: number;
  present: number;
  late: number;
  absent: number;
  sport_id: number;
}

function AttendanceModal({
  open,
  initial,
  date,
  sessionId,
  sessions,
  members,
  onClose,
  onSave,
  onDelete,
}: {
  open: boolean;
  initial: Attendance | null;
  date: string;
  sessionId: number;
  sessions: TrainingSession[];
  members: Array<{ member_id: number; name: string }>;
  onClose: () => void;
  onSave: (input: CreateAttendanceInput) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
}) {
  const defaultSession =
    sessions.find((session) => session.session_id === sessionId) ||
    sessions.find((session) => session.session_date === date) ||
    sessions[0];
  const [form, setForm] = useState<CreateAttendanceInput>(() =>
    initial
      ? {
          member_id: initial.member_id,
          session_id: initial.session_id,
          attendance_date: initial.attendance_date,
          status: initial.status as AttendanceStatus,
          check_in_time: initial.check_in_time,
          remarks: initial.remarks,
        }
      : {
          member_id: members[0]?.member_id || 1,
          session_id: defaultSession?.session_id || 1,
          attendance_date: date,
          status: "present",
          check_in_time: defaultSession?.session_time || null,
          remarks: null,
        },
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  function change<K extends keyof CreateAttendanceInput>(
    key: K,
    value: CreateAttendanceInput[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave(form);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }
  return (
    <Modal
      open={open}
      title={initial ? "Edit Attendance" : "Mark Attendance"}
      onClose={onClose}
      size="md"
      footer={
        <>
          <button
            type="button"
            className="btn btn-light rounded-pill px-3"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            form="attendance-form"
            type="submit"
            className="btn btn-accent"
          >
            {saving ? "Saving…" : "Save Record"}
          </button>
        </>
      }
    >
      <form
        id="attendance-form"
        className="row g-3"
        onSubmit={(event) => void submit(event)}
      >
        {error ? (
          <div className="col-12">
            <p className="alert alert-danger py-2" role="alert">
              {error}
            </p>
          </div>
        ) : null}
        <div className="col-md-6">
          <label className="form-label small fw-semibold" htmlFor="af-member">
            Member
          </label>
          <select
            id="af-member"
            className="form-select"
            value={form.member_id}
            onChange={(event) =>
              change("member_id", Number(event.target.value))
            }
            required
          >
            {members.map((member) => (
              <option key={member.member_id} value={member.member_id}>
                {member.name}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-semibold" htmlFor="af-session">
            Session
          </label>
          <select
            id="af-session"
            className="form-select"
            value={form.session_id}
            onChange={(event) => {
              const session = sessions.find(
                (item) => item.session_id === Number(event.target.value),
              );
              change("session_id", Number(event.target.value));
              if (session) {
                change("attendance_date", session.session_date);
                change("check_in_time", session.session_time);
              }
            }}
            required
          >
            {sessions.map((session) => (
              <option key={session.session_id} value={session.session_id}>
                {session.sport_name} · {formatDate(session.session_date)} ·{" "}
                {session.session_time}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-semibold" htmlFor="af-date">
            Date
          </label>
          <input
            id="af-date"
            className="form-control"
            type="date"
            value={form.attendance_date}
            onChange={(event) => change("attendance_date", event.target.value)}
            required
          />
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-semibold" htmlFor="af-status">
            Status
          </label>
          <select
            id="af-status"
            className="form-select"
            value={form.status}
            onChange={(event) =>
              change("status", event.target.value as AttendanceStatus)
            }
          >
            <option value="present">Present</option>
            <option value="late">Late</option>
            <option value="absent">Absent</option>
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-semibold" htmlFor="af-checkin">
            Check-in
          </label>
          <input
            id="af-checkin"
            className="form-control"
            type="time"
            value={form.check_in_time || ""}
            onChange={(event) =>
              change("check_in_time", event.target.value || null)
            }
          />
        </div>
        <div className="col-12">
          <label className="form-label small fw-semibold" htmlFor="af-remarks">
            Remarks
          </label>
          <input
            id="af-remarks"
            className="form-control"
            value={form.remarks || ""}
            onChange={(event) => change("remarks", event.target.value || null)}
            maxLength={100}
            placeholder="Optional note"
          />
        </div>
        {initial && onDelete ? (
          <div className="col-12">
            <button
              type="button"
              className="btn btn-danger-soft btn-sm rounded-pill"
              onClick={() => void onDelete(initial.attendance_id)}
            >
              Delete record
            </button>
          </div>
        ) : null}
      </form>
    </Modal>
  );
}

function AttendanceEventModal({
  event,
  onClose,
}: {
  event: AttendanceEvent | null;
  onClose: () => void;
}) {
  return (
    <Modal
      open={Boolean(event)}
      title={event?.session.sport_name || "Attendance details"}
      subtitle={event ? `${formatDate(event.session.session_date)} / ${formatTimeRange(event.session.session_time, event.session.duration)}` : undefined}
      onClose={onClose}
      size="lg"
      footer={<button type="button" className="btn btn-accent" onClick={onClose}>Close details</button>}
    >
      {event ? (
        <div className="attendance-event-detail">
          <SportDiagram sport={{ sport_id: event.session.sport_id, sport_name: event.session.sport_name }} />
          <div className="attendance-event-facts">
            <span><small>COACH</small><strong>{event.session.coach_name}</strong></span>
            <span><small>FACILITY</small><strong>{event.session.facility_name}</strong></span>
            <span><small>VISIBLE RECORDS</small><strong>{event.total}</strong></span>
            <span><small>PRESENT / LATE / ABSENT</small><strong>{event.present} / {event.late} / {event.absent}</strong></span>
          </div>
          <div className="attendance-event-records">
            <h3>Recorded check-ins</h3>
            {event.records.length ? event.records.map((record) => (
              <div className="attendance-event-record" key={record.attendance_id}>
                <strong>{record.member_name}</strong>
                <StatusBadge status={record.status}>{record.status}</StatusBadge>
                <span>{record.check_in_time ? formatTime(record.check_in_time, false) : "No check-in recorded"}</span>
                <small>{record.remarks || "No remarks"}</small>
              </div>
            )) : <p>No attendance rows match the current filters.</p>}
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

function AttendancePage() {
  useDocumentTitle("Attendance");
  const { isStaff, user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const week = getWeekWindow(searchParams.get("week"));
  const [view, setView] = useState<"week" | "list">("week");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const querySearch = useDebouncedValue(search, 220);
  const attendanceQuery = useAttendanceQuery({
    q: querySearch,
    status: statusFilter,
    week: week.weekStart,
  });
  const attendanceSummaryQuery = useAttendanceQuery({ week: week.weekStart });
  const sessionsQuery = useSessionsQuery({ week: week.weekStart });
  const membersQuery = useMembersQuery("");
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Attendance | null>(null);
  const [viewingAttendance, setViewingAttendance] = useState<AttendanceEvent | null>(null);
  const [createAt, setCreateAt] = useState<{
    date: string;
    sessionId: number;
  } | null>(null);
  const sessions = sessionsQuery.data || [];
  const records = attendanceQuery.data || [];
  const weekRecords = records.filter((record) =>
    week.days.includes(record.attendance_date),
  );
  const summaryRecords = attendanceSummaryQuery.data || records;
  const summaryWeekRecords = summaryRecords.filter((record) =>
    week.days.includes(record.attendance_date),
  );
  const present = summaryWeekRecords.filter(
    (record) => record.status.toLowerCase() === "present",
  ).length;
  const late = summaryWeekRecords.filter(
    (record) => record.status.toLowerCase() === "late",
  ).length;
  const absent = summaryWeekRecords.filter(
    (record) => record.status.toLowerCase() === "absent",
  ).length;
  const rate = summaryWeekRecords.length
    ? Math.round(((present + late) / summaryWeekRecords.length) * 100)
    : 0;
  const sessionMap = new Map(
    sessions.map((session) => [session.session_id, session]),
  );
  const grouped = new Map<string, AttendanceEvent>();
  for (const record of weekRecords) {
    const session = sessionMap.get(record.session_id);
    if (!session) continue;
    const key = `${record.attendance_date}-${record.session_id}`;
    const event = grouped.get(key) || {
      session,
      records: [],
      total: 0,
      present: 0,
      late: 0,
      absent: 0,
      sport_id: session.sport_id,
    };
    event.records.push(record);
    event.total += 1;
    if (record.status.toLowerCase() === "present") event.present += 1;
    if (record.status.toLowerCase() === "late") event.late += 1;
    if (record.status.toLowerCase() === "absent") event.absent += 1;
    grouped.set(key, event);
  }
  const events = [...grouped.values()];
  const bounds = timetableBounds(events.map((event) => event.session));
  const items: TimedItem<AttendanceEvent>[] = events.map((event) => ({
    date: event.session.session_date,
    startMin: parseTimeToMinutes(event.session.session_time),
    endMin:
      parseTimeToMinutes(event.session.session_time) + event.session.duration,
    data: event,
  }));
  const updateWeek = (value: string) =>
    setSearchParams((current) => {
      current.set(
        "week",
        toISODate(startOfWeek(new Date(`${value}T12:00:00`))),
      );
      return current;
    });

  async function saveAttendance(input: CreateAttendanceInput) {
    if (!user) return;
    if (editing)
      await dataService.updateAttendance(editing.attendance_id, input, user);
    else await dataService.createAttendance(input, user);
    await queryClient.invalidateQueries({ queryKey: ["attendance"] });
    setEditing(null);
    setCreateAt(null);
    notify(editing ? "Attendance updated." : "Attendance marked.", "success");
  }
  async function deleteAttendance(id: number) {
    if (!user || !window.confirm("Delete this attendance record?")) return;
    await dataService.deleteAttendance(id, user);
    await queryClient.invalidateQueries({ queryKey: ["attendance"] });
    setEditing(null);
    notify("Attendance record deleted.", "success");
  }
  function openAttendance(date: string, sessionId?: number) {
    const session =
      sessions.find((item) => item.session_id === sessionId) ||
      sessions.find((item) => item.session_date === date);
    setCreateAt({
      date,
      sessionId: session?.session_id || sessions[0]?.session_id || 1,
    });
  }

  if (
    attendanceQuery.isLoading ||
    attendanceSummaryQuery.isLoading ||
    sessionsQuery.isLoading
  )
    return <LoadingState label="Loading attendance records…" />;
  if (
    attendanceQuery.isError ||
    attendanceSummaryQuery.isError ||
    sessionsQuery.isError
  )
    return (
      <ErrorState
        message="We couldn’t load attendance records."
        onRetry={() => {
          void attendanceQuery.refetch();
          void attendanceSummaryQuery.refetch();
          void sessionsQuery.refetch();
        }}
      />
    );
  return (
    <>
      <div className="tt-strip">
        <div className="tt-strip-card">
          <span className="tt-strip-icon">
            <i className="bi bi-check2-circle" />
          </span>
          <div>
            <div className="tt-strip-value">{present}</div>
            <div className="tt-strip-label">Present this week</div>
          </div>
        </div>
        <div className="tt-strip-card is-amber">
          <span className="tt-strip-icon">
            <i className="bi bi-clock-history" />
          </span>
          <div>
            <div className="tt-strip-value">{late}</div>
            <div className="tt-strip-label">Late arrivals</div>
          </div>
        </div>
        <div className="tt-strip-card is-rose">
          <span className="tt-strip-icon">
            <i className="bi bi-x-circle" />
          </span>
          <div>
            <div className="tt-strip-value">{absent}</div>
            <div className="tt-strip-label">Absent</div>
          </div>
        </div>
        <div className="tt-strip-card is-purple">
          <span className="tt-strip-icon">
            <i className="bi bi-graph-up-arrow" />
          </span>
          <div>
            <div className="tt-strip-value">
              {rate}
              <span className="fs-6">%</span>
            </div>
            <div className="tt-strip-label">Attendance rate</div>
          </div>
        </div>
      </div>
      <AttendanceHeatmap days={week.days} records={weekRecords} />
      <section className="panel tt-calendar-panel">
        <div className="tt-toolbar">
          <div className="d-flex align-items-center gap-3 flex-wrap">
            <ScheduleTabs view={view} onChange={setView} label="Attendance" />
            <WeekControls
              weekStart={week.weekStart}
              weekEnd={week.weekEnd}
              weekValue={week.weekStart}
              onWeekChange={updateWeek}
            />
          </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <select
              className="form-select form-select-sm rounded-pill"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent</option>
            </select>
            <input
              className="form-control form-control-sm rounded-pill"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search attendance…"
              aria-label="Search attendance"
            />
            <span className="result-count">
              {weekRecords.length} this week · {records.length} total
            </span>
            {isStaff ? (
              <>
                <span className="tt-edit-chip">
                  <i className="bi bi-pencil-square" /> Staff edit mode
                </span>
                <button
                  type="button"
                  className="btn btn-accent py-2 px-3"
                  onClick={() => openAttendance(week.today)}
                >
                  <i className="bi bi-plus-lg" /> Mark Attendance
                </button>
              </>
            ) : null}
          </div>
        </div>
        <div className="tt-legend">
          <span className="tt-legend-item">
            <span className="tt-legend-dot is-present" />
            Present
          </span>
          <span className="tt-legend-item">
            <span className="tt-legend-dot is-late" />
            Late
          </span>
          <span className="tt-legend-item">
            <span className="tt-legend-dot is-absent" />
            Absent
          </span>
          <span className="tt-legend-hint ms-auto">
            {isStaff ? (
              <>
                <i className="bi bi-lightbulb" /> Click an empty slot or + on a
                session to mark attendance · click a member chip to edit
              </>
            ) : (
              <>
                <i className="bi bi-info-circle" /> Weekly attendance timetable
                · {String(bounds.startHour).padStart(2, "0")}:00–
                {String(bounds.endHour).padStart(2, "0")}:00
              </>
            )}
          </span>
        </div>
        {view === "week" ? (
          events.length ? (
            <TimeGrid
              days={week.days}
              hours={bounds.hours}
              items={items}
              todayISO={week.today}
              startHour={bounds.startHour}
              endHour={bounds.endHour}
              onCellClick={isStaff ? (date) => openAttendance(date) : undefined}
              onEventClick={(value) => setViewingAttendance(value as AttendanceEvent)}
              eventLabel={(value) => {
                const event = value as AttendanceEvent;
                return `${event.session.sport_name} attendance: ${event.present} present, ${event.late} late, ${event.absent} absent; coach ${event.session.coach_name}; venue ${event.session.facility_name}`;
              }}
              eventClassName={(value) => {
                const item = value as AttendanceEvent;
                const dominant =
                  item.absent > item.present && item.absent >= item.late
                    ? "is-absent"
                    : item.late > item.present
                      ? "is-late"
                      : "";
                return `tt-att-event${dominant ? ` ${dominant}` : ""}`;
              }}
              event={(event) => {
                const item = event as AttendanceEvent;
                return (
                  <>
                    <span className="tt-att-head">
                      <span className="tt-event-time">
                        {item.session.session_time}–
                        {addMinutesToTime(
                          item.session.session_time,
                          item.session.duration,
                        )}
                      </span>
                      {isStaff ? (
                        <button
                          type="button"
                          className="tt-att-add"
                          onClick={() =>
                            openAttendance(
                              item.session.session_date,
                              item.session.session_id,
                            )
                          }
                          aria-label={`Mark attendance for ${item.session.sport_name}`}
                        >
                          +
                        </button>
                      ) : null}
                    </span>
                    <span className="tt-att-title">
                      {item.session.sport_name}{" "}
                      <small>· {item.session.coach_name}</small>
                    </span>
                    <span className="tt-att-counts">
                      <span className="tt-count is-present">
                        {item.present}P
                      </span>
                      <span className="tt-count is-late">{item.late}L</span>
                      <span className="tt-count is-absent">{item.absent}A</span>
                      <span className="tt-att-total">{item.total} total</span>
                    </span>
                    <span className="tt-att-members">
                      {item.records.slice(0, 5).map((record) =>
                        isStaff ? (
                          <button
                            key={record.attendance_id}
                            type="button"
                            className={`tt-avatar st-${record.status.toLowerCase()}`}
                            onClick={() => setEditing(record)}
                            aria-label={`Edit attendance for ${record.member_name}`}
                            title={`${record.member_name} · ${record.status}`}
                          >
                            {initials(record.member_name)}
                          </button>
                        ) : (
                          <span
                            key={record.attendance_id}
                            className={`tt-avatar st-${record.status.toLowerCase()}`}
                            title={`${record.member_name} · ${record.status}`}
                          >
                            {initials(record.member_name)}
                          </span>
                        ),
                      )}
                      {item.records.length > 5 ? (
                        <span className="tt-avatar-more">
                          +{item.records.length - 5}
                        </span>
                      ) : null}
                    </span>
                  </>
                );
              }}
            />
          ) : (
            <div className="tt-empty-week">
              <i className="bi bi-clipboard2-check" />
              <strong>No attendance records this week</strong>
              <span>
                {isStaff
                  ? "Use “Mark Attendance” or switch weeks to record check-ins."
                  : "Switch weeks to see attendance records."}
              </span>
            </div>
          )
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Session</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Check-in</th>
                  <th>Remarks</th>
                  {isStaff ? <th>Action</th> : null}
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.attendance_id}>
                    <td>
                      <strong>{record.member_name}</strong>
                    </td>
                    <td>{record.session_label}</td>
                    <td>{formatDate(record.attendance_date)}</td>
                    <td>
                      <StatusBadge status={record.status} />
                    </td>
                    <td>
                      {record.check_in_time
                        ? formatTime(record.check_in_time, false)
                        : "—"}
                    </td>
                    <td>{record.remarks || "—"}</td>
                    {isStaff ? (
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success rounded-pill px-3"
                          onClick={() => setEditing(record)}
                        >
                          Edit
                        </button>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
            {!records.length ? (
              <EmptyState
                title="No attendance records found"
                description="Try another search or status."
              />
            ) : null}
          </div>
        )}
      </section>
      <AttendanceModal
        key={
          editing?.attendance_id ?? `${createAt?.date}-${createAt?.sessionId}`
        }
        open={Boolean(editing || createAt)}
        initial={editing}
        date={createAt?.date || week.today}
        sessionId={createAt?.sessionId || 0}
        sessions={sessions}
        members={(membersQuery.data || []).flatMap((member) =>
          "member_id" in member
            ? [{ member_id: member.member_id, name: member.name }]
            : [],
        )}
        onClose={() => {
          setEditing(null);
          setCreateAt(null);
        }}
        onSave={saveAttendance}
        onDelete={editing ? deleteAttendance : undefined}
      />
      <AttendanceEventModal
        event={viewingAttendance}
        onClose={() => setViewingAttendance(null)}
      />
    </>
  );
}

export default function SchedulePages({ page }: { page: SchedulePageKey }) {
  return page === "sessions" ? <SessionsPage /> : <AttendancePage />;
}
