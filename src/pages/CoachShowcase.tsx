import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { SearchBox } from "@/components/ui/SearchBox";
import { useSessionsQuery, useSportsQuery } from "@/hooks/queries";
import { formatDate, formatTimeRange } from "@/lib/dates";
import type { Coach } from "@/types";
import {
  COACH_SKILLS,
  DEMO_RATING_NOTICE,
  getIllustrativeDemoProfile,
  getOverallRating,
  getRadarPoints,
  type CoachSkillRatings,
} from "./coachSkills";

const ZERO_RATINGS: CoachSkillRatings = {
  tacticalKnowledge: 0,
  technicalExpertise: 0,
  communication: 0,
  leadership: 0,
  playerDevelopment: 0,
  matchAnalysis: 0,
};

interface CoachShowcaseProps {
  coaches: Coach[];
  search: string;
  onSearchChange: (value: string) => void;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function useAnimatedSkillRatings(
  coachId: number,
  ratings: CoachSkillRatings,
  reducedMotion: boolean,
) {
  const initialValues = COACH_SKILLS.map(() => 0);
  const [values, setValues] = useState(initialValues);
  const valueRef = useRef(initialValues);
  const targetValues = useMemo(
    () => COACH_SKILLS.map(({ key }) => ratings[key]),
    [ratings],
  );

  useEffect(() => {
    const from = valueRef.current;
    if (reducedMotion) {
      valueRef.current = targetValues;
      return;
    }

    const start = performance.now();
    let frame = 0;
    const animate = (now: number) => {
      const progress = Math.min((now - start) / 540, 1);
      const eased = 1 - (1 - progress) ** 3;
      const next = targetValues.map(
        (value, index) => from[index] + (value - from[index]) * eased,
      );
      valueRef.current = next;
      setValues(next);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [coachId, reducedMotion, targetValues]);

  return Object.fromEntries(
    COACH_SKILLS.map(({ key }, index) => [
      key,
      (reducedMotion ? targetValues : values)[index] ?? 0,
    ]),
  ) as CoachSkillRatings;
}

function RadarChart({ coachId, ratings }: { coachId: number; ratings: CoachSkillRatings }) {
  const values = COACH_SKILLS.map(({ key }) => ratings[key]);
  const centerX = 180;
  const centerY = 162;
  const radius = 94;
  const ratingLabelId = `coach-radar-title-${coachId}`;
  const polygonPoints = getRadarPoints(
    ratings,
    centerX,
    centerY,
    radius,
  );

  return (
    <svg
      key={coachId}
      className="coach-radar"
      viewBox="0 0 360 328"
      role="img"
      aria-labelledby={ratingLabelId}
    >
      <title id={ratingLabelId}>
        Illustrative six-attribute skill radar for coach profile {coachId}
      </title>
      <circle className="coach-radar-orbit" cx={centerX} cy={centerY} r="128" />
      {[22, 44, 66, 88, 110].map((level) => (
        <polygon
          key={level}
          className={level === 110 ? "coach-radar-ring is-outer" : "coach-radar-ring"}
          points={getRadarPoints(
            Object.fromEntries(
              COACH_SKILLS.map(({ key }) => [key, level]),
            ) as CoachSkillRatings,
            centerX,
            centerY,
            radius,
          )}
        />
      ))}
      {COACH_SKILLS.map((skill, index) => {
        const angle = -Math.PI / 2 + (index * Math.PI * 2) / COACH_SKILLS.length;
        const endX = centerX + Math.cos(angle) * radius;
        const endY = centerY + Math.sin(angle) * radius;
        const labelRadius = radius + 28;
        const labelX = centerX + Math.cos(angle) * labelRadius;
        const labelY = centerY + Math.sin(angle) * labelRadius;
        const valueRadius = (values[index] / 110) * radius + 14;
        const valueX = centerX + Math.cos(angle) * valueRadius;
        const valueY = centerY + Math.sin(angle) * valueRadius;
        const anchor = labelX < centerX - 12 ? "end" : labelX > centerX + 12 ? "start" : "middle";
        return (
          <g key={skill.key} className="coach-radar-axis-group">
            <line x1={centerX} y1={centerY} x2={endX} y2={endY} />
            <text className="coach-radar-axis-label" x={labelX} y={labelY + 3} textAnchor={anchor}>
              {skill.short}
            </text>
            <text className="coach-radar-value" x={valueX} y={valueY + 3} textAnchor="middle">
              {Math.round(values[index])}
            </text>
          </g>
        );
      })}
      <polygon className="coach-radar-area" points={polygonPoints} />
      {polygonPoints.split(" ").map((point, index) => {
        const [x, y] = point.split(",").map(Number);
        return <circle key={index} className="coach-radar-point" cx={x} cy={y} r="3.4" />;
      })}
      <text className="coach-radar-scale" x={centerX} y={centerY + 4} textAnchor="middle">
        0—110
      </text>
    </svg>
  );
}

function CoachSkillSheet({ coach, reducedMotion }: { coach: Coach; reducedMotion: boolean }) {
  const demoProfile = getIllustrativeDemoProfile(coach);
  const ratings = demoProfile?.ratings;
  const animatedRatings = useAnimatedSkillRatings(
    coach.coach_id,
    ratings ?? ZERO_RATINGS,
    reducedMotion,
  );
  if (!ratings) {
    return (
      <section className="coach-unrated" aria-label={`${coach.name} assessment details`}>
        <div className="coach-panel-kicker"><span /> ASSESSMENT DATA</div>
        <div className="coach-unrated-mark" aria-hidden="true">—</div>
        <h3>Parameters not rated</h3>
        <p>
          No assessment scores are recorded for this coach. The profile keeps
          to listed club details and does not infer performance.
        </p>
        <div className="coach-directory-facts">
          <span><small>SPORT</small><strong>{coach.sport_name}</strong></span>
          <span><small>EXPERIENCE</small><strong>{coach.experience} years</strong></span>
          <span><small>COACH ID</small><strong>#{String(coach.coach_id).padStart(3, "0")}</strong></span>
        </div>
      </section>
    );
  }

  const displayedOverall = getOverallRating(animatedRatings);

  return (
    <section className="coach-assessment" aria-label={`${coach.name} illustrative skill parameters`}>
      <div className="coach-assessment-head">
        <div>
          <p className="coach-panel-kicker"><span /> ILLUSTRATIVE PARAMETER MODEL</p>
          <p className="coach-demo-note">{DEMO_RATING_NOTICE}</p>
        </div>
        <span className="coach-scale-label">RANGE / 0—110</span>
      </div>

      <div className="coach-performance-grid">
        <div className="coach-radar-wrap">
          <RadarChart coachId={coach.coach_id} ratings={animatedRatings} />
          <div className="coach-radar-caption">
            <span>FIG. 01</span><span>ATTRIBUTE MATRIX</span>
          </div>
        </div>
        <div className="coach-rating-column">
          <div className="coach-overall">
            <div className="coach-overall-copy">
              <span>ILLUSTRATIVE MEAN · SIX AXES</span>
              <strong>{displayedOverall}<small>/110</small></strong>
            </div>
            <div className="coach-assessment-scale" aria-label="Illustrative scale from zero to one hundred ten">
              <span>SCALE</span><strong>0—110</strong>
            </div>
          </div>
          <div className="coach-skill-list" aria-label="Individual illustrative skill ratings">
            {COACH_SKILLS.map((skill) => {
              const value = animatedRatings[skill.key];
              return (
                <div className="coach-skill-row" key={`${coach.coach_id}-${skill.key}`}>
                  <div className="coach-skill-line">
                    <span>{skill.label}</span>
                    <strong>{value}<small>/110</small></strong>
                  </div>
                  <div
                    className="coach-skill-meter"
                    role="meter"
                    aria-label={skill.label}
                    aria-valuemin={0}
                    aria-valuemax={110}
                    aria-valuenow={value}
                  >
                    <span style={{ transform: `scaleX(${value / 110})` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <p className="coach-assessment-footnote">Example scores are illustrative only and are not verified assessments.</p>
    </section>
  );
}

export function CoachShowcase({
  coaches,
  search,
  onSearchChange,
  loading,
  error,
  onRetry,
}: CoachShowcaseProps) {
  const [sportFilter, setSportFilter] = useState("all");
  const [selectedCoachId, setSelectedCoachId] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const sportsQuery = useSportsQuery();
  const sessionsQuery = useSessionsQuery();
  const allCoaches = coaches.toSorted((a, b) => a.coach_id - b.coach_id);
  const searchNeedle = search.trim().toLocaleLowerCase();
  const matchingCoaches = allCoaches.filter(
    (coach) =>
      !searchNeedle ||
      coach.name.toLocaleLowerCase().includes(searchNeedle) ||
      coach.sport_name.toLocaleLowerCase().includes(searchNeedle),
  );
  const visibleCoaches = matchingCoaches.filter(
    (coach) => sportFilter === "all" || coach.sport_name === sportFilter,
  );
  const selectedCoach =
    visibleCoaches.find((coach) => coach.coach_id === selectedCoachId) ??
    visibleCoaches[0] ??
    null;
  const selectedIndex = selectedCoach
    ? visibleCoaches.findIndex((coach) => coach.coach_id === selectedCoach.coach_id)
    : -1;
  const linkedSessions = selectedCoach
    ? (sessionsQuery.data ?? [])
        .filter((session) => session.coach_id === selectedCoach.coach_id)
        .toSorted((a, b) =>
          `${a.session_date}T${a.session_time}`.localeCompare(`${b.session_date}T${b.session_time}`),
        )
        .slice(0, 3)
    : [];
  const sportOptions = [
    ...new Set(
      (sportsQuery.data || allCoaches.map((coach) => ({ sport_name: coach.sport_name })))
        .map((sport) => sport.sport_name)
        .filter(Boolean),
    ),
  ].toSorted((a, b) => a.localeCompare(b));

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    motionPreference.addEventListener("change", updatePreference);
    return () => motionPreference.removeEventListener("change", updatePreference);
  }, []);

  function moveSelection(direction: -1 | 1) {
    if (!visibleCoaches.length) return;
    const nextIndex = (selectedIndex + direction + visibleCoaches.length) % visibleCoaches.length;
    setSelectedCoachId(visibleCoaches[nextIndex].coach_id);
  }

  function handleRosterKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    if (!visibleCoaches.length) return;
    const nextIndex = (selectedIndex + direction + visibleCoaches.length) % visibleCoaches.length;
    const nextCoach = visibleCoaches[nextIndex];
    setSelectedCoachId(nextCoach.coach_id);
    requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>(`[data-coach-id="${nextCoach.coach_id}"]`)?.focus();
    });
  }

  return (
    <div className="coach-index">
      <div className="coach-index-tools">
        <SearchBox
          value={search}
          onChange={onSearchChange}
          placeholder="Find a coach or sport…"
          label="Search coach profiles"
        />
        <label className="coach-sport-filter">
          <span>SPORT FILTER</span>
          <select value={sportFilter} onChange={(event) => setSportFilter(event.target.value)}>
            <option value="all">All sports</option>
            {sportOptions.map((sport) => <option key={sport} value={sport}>{sport}</option>)}
          </select>
        </label>
        <span className="coach-index-count">
          {loading ? "Loading profiles…" : `${visibleCoaches.length} / ${allCoaches.length} profiles`}
        </span>
      </div>

      {loading ? <LoadingState label="Loading coach profiles…" /> : null}
      {!loading && error ? <ErrorState message="We couldn’t load the coach profiles." onRetry={onRetry} /> : null}
      {!loading && !error && !visibleCoaches.length ? (
        <div className="coach-index-empty">
          <span className="coach-panel-kicker"><span /> NO MATCHING PROFILES</span>
          <p>Try another search or clear the sport filter.</p>
          <button type="button" onClick={() => { onSearchChange(""); setSportFilter("all"); }}>
            Clear search and filter
          </button>
        </div>
      ) : null}

      {!loading && !error && selectedCoach ? (
        <>
          <div className="coach-index-roster-head">
            <p className="coach-panel-kicker"><span /> COACH DIRECTORY</p>
            <div className="coach-index-roster-controls">
              <span>{String(selectedIndex + 1).padStart(2, "0")} / {String(visibleCoaches.length).padStart(2, "0")}</span>
              <button type="button" aria-label="Previous coach" onClick={() => moveSelection(-1)} disabled={visibleCoaches.length < 2}>
                <i className="bi bi-arrow-left" aria-hidden="true" />
              </button>
              <button type="button" aria-label="Next coach" onClick={() => moveSelection(1)} disabled={visibleCoaches.length < 2}>
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="coach-index-roster" role="group" aria-label="Choose a coach" onKeyDown={handleRosterKeyDown}>
            {visibleCoaches.map((coach, index) => {
              const selected = coach.coach_id === selectedCoach.coach_id;
              return (
                <button
                  key={coach.coach_id}
                  type="button"
                  data-coach-id={coach.coach_id}
                  aria-pressed={selected}
                  className={`coach-index-roster-item${selected ? " is-selected" : ""}`}
                  onClick={() => setSelectedCoachId(coach.coach_id)}
                >
                  <span className="coach-index-roster-thumb">
                    <span aria-hidden="true">{initials(coach.name)}</span>
                  </span>
                  <span className="coach-index-roster-copy">
                    <strong>{coach.name}</strong>
                    <small>{coach.sport_name}</small>
                  </span>
                  <span className="coach-index-roster-number">{String(index + 1).padStart(2, "0")}</span>
                </button>
              );
            })}
          </div>

          <article className="coach-profile-sheet">
            <header className="coach-sheet-head">
                  <span>COACH PROFILE <strong>/{String(selectedCoach.coach_id).padStart(2, "0")}</strong></span>
                  <span>CURRENT CLUB RECORD</span>
            </header>
            <div className="coach-sheet-grid">
              <section className="coach-portrait-panel" aria-label={`${selectedCoach.name} coach profile; portrait unavailable`}>
                <span className="coach-profile-watermark" aria-hidden="true">{selectedCoach.sport_name}</span>
                <span className="coach-profile-index" aria-hidden="true">{String(selectedCoach.coach_id).padStart(2, "0")}</span>
                <div className="coach-initials-art">
                  <span className="coach-initials-fallback" aria-hidden="true">{initials(selectedCoach.name)}</span>
                  <svg className="coach-tech-overlay" viewBox="0 0 620 680" fill="none" aria-hidden="true">
                    <path d="M36 38h548v604H36zM36 170h548M36 510h548M310 38v604" />
                    <circle cx="310" cy="340" r="126" />
                    <path d="m36 38 54 54m530-54-54 54M36 642l54-54m494 54 54-54" />
                  </svg>
                </div>
                <div className="coach-portrait-caption">
                  <span>{selectedCoach.sport_name} / COACH</span>
                  <span>PORTRAIT NOT PROVIDED</span>
                </div>
              </section>

              <div className="coach-data-panel">
                <div className="coach-identity-block">
                  <p className="coach-profile-kicker">CURRENT COACH RECORD / {selectedCoach.sport_name.toUpperCase()}</p>
                  <h2 key={selectedCoach.coach_id} className="coach-profile-name" aria-live="polite" aria-atomic="true">{selectedCoach.name}</h2>
                  <p className="coach-specialization">
                    <span>ASSIGNED SPORT / {selectedCoach.sport_name}</span>
                    <span>Specialization not listed in coach records</span>
                  </p>
                  <div className="coach-profile-facts">
                    <span><small>SPORT</small><strong>{selectedCoach.sport_name}</strong></span>
                    <span><small>EXPERIENCE</small><strong>{selectedCoach.experience} yrs</strong></span>
                    <span><small>COACH ID</small><strong>#{String(selectedCoach.coach_id).padStart(3, "0")}</strong></span>
                  </div>
                </div>
                <section className="coach-linked-sessions" aria-label="Linked coaching sessions and facilities">
                  <header>
                    <span>RECORDED SESSIONS</span>
                    <Link to="/sessions">Training calendar</Link>
                  </header>
                  {linkedSessions.length ? linkedSessions.map((session) => (
                    <div className="coach-linked-session" key={session.session_id}>
                      <span><strong>{session.sport_name}</strong><small>{formatDate(session.session_date, { weekday: "short", day: "2-digit", month: "short" })}</small></span>
                      <span><strong>{formatTimeRange(session.session_time, session.duration)}</strong><small>{session.duration} min</small></span>
                      <Link to="/facilities">{session.facility_name}</Link>
                    </div>
                  )) : <p>No sessions are linked to this coach in the current schedule.</p>}
                </section>
                <CoachSkillSheet coach={selectedCoach} reducedMotion={reducedMotion} />
              </div>
            </div>
          </article>
        </>
      ) : null}
    </div>
  );
}
