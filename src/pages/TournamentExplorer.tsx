import { useState } from "react";
import { Link } from "react-router-dom";
import { SportDiagram } from "@/components/SportDiagram";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { env } from "@/config/env";
import { useAuth } from "@/features/auth/AuthContext";
import { useTournamentsQuery } from "@/hooks/queries";
import { formatDate, toISODate } from "@/lib/dates";
import { formatCurrency } from "@/lib/utils";
import { getTournamentPhase, type TournamentPhase } from "./competitionData";

const phaseOptions: Array<{ value: "all" | TournamentPhase; label: string }> = [
  { value: "all", label: "All events" },
  { value: "upcoming", label: "Upcoming" },
  { value: "ongoing", label: "In progress" },
  { value: "completed", label: "Completed" },
];

export function TournamentExplorer() {
  const { isStaff } = useAuth();
  const enabled = isStaff || env.seedEnabled;
  const result = useTournamentsQuery("", enabled);
  const [search, setSearch] = useState("");
  const [phaseFilter, setPhaseFilter] = useState<"all" | TournamentPhase>("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const tournaments = result.data || [];
  const [today] = useState(() => toISODate(new Date()));
  const needle = search.trim().toLocaleLowerCase();
  const filtered = tournaments
    .filter((event) =>
      !needle ||
      `${event.tournament_name} ${event.sport_name} ${event.venue}`
        .toLocaleLowerCase()
        .includes(needle),
    )
    .filter((event) => phaseFilter === "all" || getTournamentPhase(event, today) === phaseFilter)
    .toSorted((a, b) => a.start_date.localeCompare(b.start_date));
  const selected =
    filtered.find((event) => event.tournament_id === selectedId) ||
    filtered.find((event) => getTournamentPhase(event, today) !== "completed") ||
    filtered[0] ||
    null;
  const nextEvent = tournaments
    .filter((event) => getTournamentPhase(event, today) !== "completed")
    .toSorted((a, b) => a.start_date.localeCompare(b.start_date))[0];
  const phaseCounts = {
    all: tournaments.length,
    upcoming: tournaments.filter((event) => getTournamentPhase(event, today) === "upcoming").length,
    ongoing: tournaments.filter((event) => getTournamentPhase(event, today) === "ongoing").length,
    completed: tournaments.filter((event) => getTournamentPhase(event, today) === "completed").length,
  };

  if (!enabled) return <div className="competition-empty" role="status"><strong>Competition data restricted</strong><p>The connected API does not expose tournament records to this account role.</p></div>;
  if (result.isLoading) return <LoadingState label="Loading competition calendar…" />;
  if (result.isError) return <ErrorState message="We couldn’t load the tournament calendar." onRetry={() => void result.refetch()} />;

  return (
    <div className="competition-center">
      <div className="competition-tools">
        <label className="competition-search">
          <i className="bi bi-search" aria-hidden="true" />
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search events, sport or venue…" aria-label="Search tournaments" />
        </label>
        <span>{tournaments.length} source events</span>
      </div>
      <div className="competition-phase-tabs" role="group" aria-label="Filter competitions by status">
        {phaseOptions.map((option) => (
          <button type="button" key={option.value} aria-pressed={phaseFilter === option.value} className={phaseFilter === option.value ? "is-active" : ""} onClick={() => setPhaseFilter(option.value)}>
            <span>{option.label}</span><strong>{phaseCounts[option.value]}</strong>
          </button>
        ))}
      </div>

      {selected ? (
        <div className="competition-layout">
          <article key={selected.tournament_id} className="competition-feature">
            <div className="competition-feature-copy">
              <p className="competition-kicker"><span />{selected.sport_name} / {getTournamentPhase(selected, today).toUpperCase()}</p>
              <h2>{selected.tournament_name}</h2>
              <p className="competition-venue">{selected.venue}</p>
              <div className="competition-date-range">
                <div><span>START</span><strong>{formatDate(selected.start_date)}</strong></div>
                <div><span>END</span><strong>{formatDate(selected.end_date)}</strong></div>
                <div><span>ENTRY FEE</span><strong>{formatCurrency(selected.entry_fee)}</strong></div>
              </div>
              <Link className="competition-action" to="/registrations">View registrations <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
            </div>
            <SportDiagram sport={{ sport_id: selected.sport_id, sport_name: selected.sport_name }} className="competition-diagram" />
          </article>

          <aside className="competition-timeline" aria-label="Tournament timeline">
            <div className="competition-timeline-head">
              <p className="competition-kicker"><span />EVENT FILES</p>
              <strong>{filtered.length} listed</strong>
            </div>
            {filtered.map((event, index) => {
              const phase = getTournamentPhase(event, today);
              return (
                <button type="button" key={event.tournament_id} aria-pressed={selected.tournament_id === event.tournament_id} className={`competition-event${selected.tournament_id === event.tournament_id ? " is-selected" : ""}`} onClick={() => setSelectedId(event.tournament_id)}>
                  <span className="competition-event-index">{String(index + 1).padStart(2, "0")}</span>
                  <time dateTime={event.start_date}>{formatDate(event.start_date, { day: "2-digit", month: "short", year: undefined })}</time>
                  <span className="competition-event-copy"><strong>{event.tournament_name}</strong><small>{event.sport_name} / {event.venue}</small></span>
                  <span className={`competition-phase is-${phase}`}>{phase}</span>
                </button>
              );
            })}
          </aside>
        </div>
      ) : (
        <div className="competition-empty" role="status">
          <span className="competition-kicker"><span /> NO MATCHING EVENTS</span>
          <p>Try another search or status filter.</p>
          <button type="button" onClick={() => { setSearch(""); setPhaseFilter("all"); }}>Clear filters</button>
        </div>
      )}
      {!nextEvent && tournaments.length ? <p className="competition-archive-note">All recorded competitions are complete. No bracket or result data is shown unless it exists in the directory.</p> : null}
    </div>
  );
}
