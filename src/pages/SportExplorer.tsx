import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { SportDiagram } from "@/components/SportDiagram";
import { WeekActivityChart } from "@/components/WeekActivityChart";
import { useAuth } from "@/features/auth/AuthContext";
import {
  useCoachesQuery,
  useFacilitiesQuery,
  useSessionsQuery,
  useTournamentsQuery,
} from "@/hooks/queries";
import { env } from "@/config/env";
import { addDays, formatDate, formatTime, toISODate } from "@/lib/dates";
import { formatCurrency } from "@/lib/utils";
import type { Sport } from "@/types";
import { SearchBox } from "@/components/ui/SearchBox";
import { getDailySessionCounts } from "./dashboardMetrics";

interface SportExplorerProps {
  sports: Sport[];
  search: string;
  onSearchChange: (value: string) => void;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}

export function SportExplorer({
  sports,
  search,
  onSearchChange,
  loading,
  error,
  onRetry,
}: SportExplorerProps) {
  const { isStaff } = useAuth();
  const relatedDataEnabled = isStaff || env.seedEnabled;
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [today] = useState(() => toISODate(new Date()));
  const coachesQuery = useCoachesQuery("", relatedDataEnabled);
  const facilitiesQuery = useFacilitiesQuery("", relatedDataEnabled);
  const sessionsQuery = useSessionsQuery({}, relatedDataEnabled);
  const tournamentsQuery = useTournamentsQuery("", relatedDataEnabled);
  const searchNeedle = search.trim().toLocaleLowerCase();
  const filteredSports = sports
    .filter((sport) =>
      !searchNeedle ||
      `${sport.sport_name} ${sport.sport_type} ${sport.category} ${sport.description || ""}`
        .toLocaleLowerCase()
        .includes(searchNeedle),
    )
    .filter((sport) => categoryFilter === "all" || sport.category === categoryFilter)
    .toSorted((a, b) => a.sport_id - b.sport_id);
  const [selectedSportId, setSelectedSportId] = useState<number | null>(null);
  const selectedSport =
    filteredSports.find((sport) => sport.sport_id === selectedSportId) ||
    filteredSports[0] ||
    null;
  const selectedCoaches = (coachesQuery.data || []).filter(
    (coach) => coach.sport_id === selectedSport?.sport_id,
  );
  const selectedFacilities = (facilitiesQuery.data || []).filter(
    (facility) => facility.sport_id === selectedSport?.sport_id,
  );
  const todayDate = new Date(`${today}T00:00:00`);
  const nextWeek = toISODate(addDays(todayDate, 6));
  const weekDays = Array.from({ length: 7 }, (_, index) => toISODate(addDays(todayDate, index)));
  const sportWeekSessions = (sessionsQuery.data || [])
    .filter(
      (session) =>
        session.sport_id === selectedSport?.sport_id &&
        session.session_date >= today &&
        session.session_date <= nextWeek,
    )
    .toSorted((a, b) =>
      `${a.session_date}${a.session_time}`.localeCompare(
        `${b.session_date}${b.session_time}`,
      ),
    );
  const upcomingSessions = sportWeekSessions.slice(0, 3);
  const upcomingTournaments = (tournamentsQuery.data || [])
    .filter(
      (tournament) =>
        tournament.sport_id === selectedSport?.sport_id &&
        tournament.end_date >= today,
    )
    .toSorted((a, b) => a.start_date.localeCompare(b.start_date));
  const categories = useMemo(
    () => [...new Set(sports.map((sport) => sport.category))].sort((a, b) => a.localeCompare(b)),
    [sports],
  );

  if (loading) return <div className="sport-explorer-state" role="status">Loading sports programme…</div>;
  if (error) {
    return (
      <div className="sport-explorer-state" role="alert">
        <h2>Sports data is unavailable</h2>
        <p>Try the request again to reload the club programme.</p>
        <button type="button" onClick={onRetry}>Retry</button>
      </div>
    );
  }

  return (
    <div className="sports-explorer">
      <div className="sports-explorer-tools">
        <SearchBox
          value={search}
          onChange={onSearchChange}
          placeholder="Search sports, types, programmes…"
          label="Search sport programmes"
        />
        <label className="sports-category-filter">
          <span>PROGRAMME TYPE</span>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            <option value="all">All categories</option>
            {categories.map((category) => <option value={category} key={category}>{category}</option>)}
          </select>
        </label>
        <span className="sports-results-count">{filteredSports.length} / {sports.length} sports</span>
      </div>

      {selectedSport ? (
        <>
          <div className="sport-switcher" role="group" aria-label="Select a sport">
            {filteredSports.map((sport, index) => (
              <button
                type="button"
                key={sport.sport_id}
                aria-pressed={selectedSport.sport_id === sport.sport_id}
                className={`sport-switcher-item${selectedSport.sport_id === sport.sport_id ? " is-selected" : ""}`}
                onClick={() => setSelectedSportId(sport.sport_id)}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{sport.sport_name}</strong>
              </button>
            ))}
          </div>

          <article key={selectedSport.sport_id} className="sport-focus">
            <header className="sport-focus-header">
              <div>
                <p className="sport-focus-kicker"><span />{selectedSport.category} / {selectedSport.sport_type}</p>
                <h2>{selectedSport.sport_name}</h2>
                <p>{selectedSport.description || "Programme details are maintained by the club."}</p>
              </div>
              <div className="sport-focus-index">
                <span>PROGRAMME</span>
                <strong>{String(selectedSport.sport_id).padStart(2, "0")}</strong>
              </div>
            </header>

            <div className="sport-focus-layout">
              <SportDiagram sport={selectedSport} className="sport-focus-diagram" />
              <aside className="sport-data-rail" aria-label={`${selectedSport.sport_name} details`}>
                <div className="sport-facts-strip">
                  <div><span>PROGRAMME FEE</span><strong>{formatCurrency(selectedSport.fees)}</strong></div>
                  <div><span>SESSION LENGTH</span><strong>{selectedSport.duration} min</strong></div>
                </div>
                <WeekActivityChart
                  days={weekDays}
                  counts={getDailySessionCounts(sportWeekSessions, weekDays)}
                  label={`${selectedSport.sport_name} sessions / next seven days`}
                  currentDay={today}
                />

                <section className="sport-linked-block">
                  <div className="sport-linked-heading"><span>FACILITIES</span><span>{selectedFacilities.length} assigned</span></div>
                  {selectedFacilities.length ? selectedFacilities.map((facility) => (
                    <div className="sport-linked-row" key={facility.facility_id}>
                      <span className="sport-linked-symbol" aria-hidden="true"><i className="bi bi-geo-alt" /></span>
                      <div><strong>{facility.facility_name}</strong><small>{facility.location} / capacity {facility.capacity}</small></div>
                    </div>
                  )) : <p className="sport-linked-empty">No facility records are assigned to this sport.</p>}
                </section>

                <section className="sport-linked-block">
                  <div className="sport-linked-heading"><span>COACHING TEAM</span><span>{selectedCoaches.length} assigned</span></div>
                  {selectedCoaches.length ? selectedCoaches.map((coach) => (
                    <div className="sport-linked-row" key={coach.coach_id}>
                      <span className="sport-linked-symbol" aria-hidden="true"><i className="bi bi-person-badge" /></span>
                      <div><strong>{coach.name}</strong><small>{coach.experience} years experience</small></div>
                    </div>
                  )) : <p className="sport-linked-empty">No coach records are assigned to this sport.</p>}
                </section>

                <section className="sport-linked-block">
                  <div className="sport-linked-heading"><span>NEXT 7 DAYS</span><span>{upcomingSessions.length} shown</span></div>
                  {upcomingSessions.length ? upcomingSessions.map((session) => (
                    <div className="sport-session-row" key={session.session_id}>
                      <time dateTime={`${session.session_date}T${session.session_time}`}>
                        <strong>{formatDate(session.session_date, { weekday: "short", day: "2-digit", month: "short", year: undefined })}</strong>
                        <span>{formatTime(session.session_time)}</span>
                      </time>
                      <span>{session.facility_name}</span>
                    </div>
                  )) : <p className="sport-linked-empty">No sessions scheduled in the next seven days.</p>}
                </section>

                {upcomingTournaments[0] ? (
                  <section className="sport-tournament-spotlight">
                    <span>NEXT COMPETITION</span>
                    <strong>{upcomingTournaments[0].tournament_name}</strong>
                    <small>{formatDate(upcomingTournaments[0].start_date)} / {upcomingTournaments[0].venue}</small>
                    <Link to="/tournaments">Open competition center <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
                  </section>
                ) : null}

                <Link className="sport-schedule-link" to="/sessions">Open training schedule <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
              </aside>
            </div>
            <footer className="sport-focus-footer">
              <span>SCHEMATIC DIAGRAMS ARE ILLUSTRATIVE</span>
              <span>CLUB PROGRAMME DATA / {today}</span>
            </footer>
          </article>
        </>
      ) : (
        <div className="sport-explorer-state" role="status">
          <h2>No sports match these filters</h2>
          <p>Try another search or programme category.</p>
          <button type="button" onClick={() => { onSearchChange(""); setCategoryFilter("all"); }}>Clear filters</button>
        </div>
      )}
    </div>
  );
}
