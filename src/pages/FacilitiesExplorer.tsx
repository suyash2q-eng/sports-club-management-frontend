import { useState } from "react";
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { SportDiagram } from "@/components/SportDiagram";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { SearchBox } from "@/components/ui/SearchBox";
import { env } from "@/config/env";
import { useAuth } from "@/features/auth/AuthContext";
import { useFacilitiesQuery, useSessionsQuery } from "@/hooks/queries";
import { addDays, formatDate, formatTimeRange, toISODate } from "@/lib/dates";
import type { Facility, TrainingSession } from "@/types";

export function FacilitiesExplorer() {
  const { isStaff } = useAuth();
  const enabled = isStaff || env.seedEnabled;
  const facilitiesQuery = useFacilitiesQuery("", enabled);
  const sessionsQuery = useSessionsQuery({}, enabled);
  const [search, setSearch] = useState("");
  const [sportFilter, setSportFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [today] = useState(() => toISODate(new Date()));
  const allFacilities = facilitiesQuery.data || [];
  const needle = search.trim().toLocaleLowerCase();
  const filteredFacilities = allFacilities
    .filter((facility) =>
      !needle ||
      `${facility.facility_name} ${facility.location} ${facility.sport_name}`
        .toLocaleLowerCase()
        .includes(needle),
    )
    .filter((facility) => sportFilter === "all" || facility.sport_name === sportFilter)
    .toSorted((a, b) => a.facility_name.localeCompare(b.facility_name));
  const facility =
    filteredFacilities.find((item) => item.facility_id === selectedId) ||
    filteredFacilities[0] ||
    null;
  const sportOptions = [...new Set(allFacilities.map((item) => item.sport_name))]
    .toSorted((a, b) => a.localeCompare(b));
  const lastDay = toISODate(addDays(new Date(`${today}T00:00:00`), 6));
  const upcoming = (sessionsQuery.data || [])
    .filter(
      (session) =>
        session.facility_id === facility?.facility_id &&
        session.session_date >= today &&
        session.session_date <= lastDay,
    )
    .toSorted((a, b) =>
      `${a.session_date}${a.session_time}`.localeCompare(
        `${b.session_date}${b.session_time}`,
      ),
    )
    .slice(0, 4);

  if (!enabled) {
    return <div className="facility-empty-state" role="status"><span className="facility-label">FACILITY DATA RESTRICTED</span><p>The connected API does not expose facility records to this account role.</p></div>;
  }
  if (facilitiesQuery.isLoading) return <LoadingState label="Loading venue explorer…" />;
  if (facilitiesQuery.isError) {
    return <ErrorState message="We couldn’t load facilities." onRetry={() => void facilitiesQuery.refetch()} />;
  }

  return (
    <div className="facility-explorer">
      <div className="facility-explorer-tools">
        <SearchBox value={search} onChange={setSearch} placeholder="Find a venue, sport or location…" label="Search club facilities" />
        <label className="facility-sport-filter">
          <span>SPORT</span>
          <select value={sportFilter} onChange={(event) => setSportFilter(event.target.value)}>
            <option value="all">All sports</option>
            {sportOptions.map((sport) => <option value={sport} key={sport}>{sport}</option>)}
          </select>
        </label>
        <span className="facility-result-count">{filteredFacilities.length} / {allFacilities.length} venues</span>
      </div>

      {filteredFacilities.length ? (
        <>
          <div className="facility-nav" role="group" aria-label="Select a venue">
            {filteredFacilities.map((item, index) => (
              <button
                type="button"
                key={item.facility_id}
                aria-pressed={facility?.facility_id === item.facility_id}
                className={`facility-nav-item${facility?.facility_id === item.facility_id ? " is-selected" : ""}`}
                onClick={() => setSelectedId(item.facility_id)}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{item.facility_name}</strong>
                <small>{item.sport_name}</small>
              </button>
            ))}
          </div>

          {facility ? (
            <FacilityProfile
              facility={facility}
              upcoming={upcoming}
              sessionsLoading={sessionsQuery.isLoading}
              sessionsUnavailable={sessionsQuery.isError || !enabled}
            />
          ) : null}
        </>
      ) : (
        <div className="facility-empty-state">
          <span className="facility-label">NO VENUE MATCHES</span>
          <p>Try another search or clear the sport filter.</p>
          <button type="button" onClick={() => { setSearch(""); setSportFilter("all"); }}>Clear filters</button>
        </div>
      )}
    </div>
  );
}

function FacilityProfile({
  facility,
  upcoming,
  sessionsLoading,
  sessionsUnavailable,
}: {
  facility: Facility;
  upcoming: TrainingSession[];
  sessionsLoading: boolean;
  sessionsUnavailable: boolean;
}) {
  const openMinutes = parseTime(facility.opening_time);
  const closeMinutes = parseTime(facility.closing_time);
  const hoursStyle = {
    "--facility-open": `${(openMinutes / 1440) * 100}%`,
    "--facility-span": `${((closeMinutes - openMinutes) / 1440) * 100}%`,
  } as CSSProperties;

  return (
    <article key={facility.facility_id} className="facility-profile">
      <header className="facility-profile-head">
        <div>
          <p className="facility-label"><span /> {facility.sport_name} / VENUE EXPLORER</p>
          <h2>{facility.facility_name}</h2>
          <p>{facility.location} · {facility.capacity} listed places</p>
        </div>
        <div className="facility-profile-id"><span>FACILITY</span><strong>{String(facility.facility_id).padStart(2, "0")}</strong></div>
      </header>
      <div className="facility-profile-grid">
        <SportDiagram sport={{ sport_id: facility.sport_id, sport_name: facility.sport_name }} className="facility-diagram" />
        <div className="facility-details">
          <div className="facility-hours-panel">
            <div className="facility-detail-heading"><span>LISTED OPERATING HOURS</span><span>LOCAL CLUB TIME</span></div>
            <div className="facility-hours-labels"><time>00:00</time><time>06:00</time><time>12:00</time><time>18:00</time><time>24:00</time></div>
            <div className="facility-hours-track" style={hoursStyle}><span /></div>
            <div className="facility-hours-values"><strong>{facility.opening_time}</strong><strong>{facility.closing_time}</strong></div>
            <p>Listed hours only · this does not represent live availability.</p>
          </div>
          <div className="facility-session-list">
            <div className="facility-detail-heading"><span>SESSIONS / NEXT 7 DAYS</span><span>{upcoming.length}</span></div>
            {upcoming.length ? upcoming.map((session) => (
              <div className="facility-session-row" key={session.session_id}>
                <time dateTime={`${session.session_date}T${session.session_time}`}>
                  <strong>{formatDate(session.session_date, { weekday: "short", day: "2-digit", month: "short", year: undefined })}</strong>
                  <span>{formatTimeRange(session.session_time, session.duration)}</span>
                </time>
                <span>{session.coach_name}</span>
              </div>
            )) : (
              <p className="facility-no-sessions">
                {sessionsLoading
                  ? "Loading scheduled sessions…"
                  : sessionsUnavailable
                    ? "Session schedule data is unavailable for this account."
                    : "No training sessions are scheduled at this venue in the next seven days."}
              </p>
            )}
          </div>
          <Link className="facility-schedule-link" to="/sessions">Open training schedule <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
        </div>
      </div>
      <footer className="facility-profile-foot"><span>VENUE SCHEMATIC IS ILLUSTRATIVE</span><span>NO FLOOR PLAN DATA PROVIDED</span></footer>
    </article>
  );
}

function parseTime(value: string): number {
  const [hour, minute] = value.split(":").map(Number);
  return (hour || 0) * 60 + (minute || 0);
}
