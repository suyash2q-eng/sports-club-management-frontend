import { useState } from "react";
import { Link } from "react-router-dom";
import { formatDate } from "@/lib/dates";
import type { TournamentRegistration } from "@/types";

interface RegistrationExplorerProps {
  registrations: TournamentRegistration[];
  search: string;
  onSearchChange: (value: string) => void;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}

const paymentStates = ["all", "paid", "pending", "failed", "other"] as const;

function initials(value: string) {
  return value.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function paymentTone(status: string | null) {
  const value = (status || "unknown").toLowerCase();
  return value === "paid" || value === "completed" ? "is-paid" : value === "pending" ? "is-pending" : value === "failed" ? "is-failed" : "is-unknown";
}

export function RegistrationExplorer({ registrations, search, onSearchChange, loading, error, onRetry }: RegistrationExplorerProps) {
  const [paymentFilter, setPaymentFilter] = useState<(typeof paymentStates)[number]>("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const needle = search.trim().toLocaleLowerCase();
  const ordered = registrations.toSorted((a, b) => b.registration_date.localeCompare(a.registration_date));
  const filtered = ordered.filter((entry) => {
    const status = (entry.payment_status || "").toLowerCase();
      const statusMatches =
        paymentFilter === "all" ||
        (paymentFilter === "paid" && ["paid", "completed"].includes(status)) ||
        (paymentFilter === "other" && !["paid", "completed", "pending", "failed"].includes(status)) ||
        status === paymentFilter;
    return (
      (!needle || `${entry.member_name} ${entry.tournament_name} ${entry.team_name || "individual"}`.toLocaleLowerCase().includes(needle)) &&
      statusMatches
    );
  });
  const selected = filtered.find((entry) => entry.registration_id === selectedId) || filtered[0] || null;
  const paymentCounts = {
    all: registrations.length,
    paid: registrations.filter((entry) => ["paid", "completed"].includes((entry.payment_status || "").toLowerCase())).length,
    pending: registrations.filter((entry) => (entry.payment_status || "").toLowerCase() === "pending").length,
    failed: registrations.filter((entry) => (entry.payment_status || "").toLowerCase() === "failed").length,
    other: registrations.filter((entry) => !["paid", "completed", "pending", "failed"].includes((entry.payment_status || "").toLowerCase())).length,
  };
  const grouped = new Map<string, Map<string, TournamentRegistration[]>>();
  filtered.forEach((entry) => {
    const tournamentGroup = grouped.get(entry.tournament_name) || new Map<string, TournamentRegistration[]>();
    const teamKey = entry.team_name || "Individual entries";
    const teamGroup = tournamentGroup.get(teamKey) || [];
    teamGroup.push(entry);
    tournamentGroup.set(teamKey, teamGroup);
    grouped.set(entry.tournament_name, tournamentGroup);
  });

  if (loading) return <div className="registration-loading" role="status">Loading competition entries…</div>;
  if (error) return <div className="registration-empty" role="alert"><strong>Competition entries are unavailable</strong><span>Try loading the records again.</span><button type="button" onClick={onRetry}>Retry</button></div>;

  return (
    <div className="registration-center">
      <div className="registration-overview">
        <div><span>RECORDED ENTRIES</span><strong>{registrations.length}</strong></div>
        <div className="is-paid"><span>PAID / COMPLETED</span><strong>{paymentCounts.paid}</strong></div>
        <div className="is-pending"><span>AWAITING PAYMENT</span><strong>{paymentCounts.pending}</strong></div>
        <div className="is-failed"><span>FAILED</span><strong>{paymentCounts.failed}</strong></div>
        <div className="is-other"><span>OTHER / UNKNOWN</span><strong>{paymentCounts.other}</strong></div>
      </div>
      <div className="registration-distribution" role="img" aria-label={`${paymentCounts.paid} paid or completed, ${paymentCounts.pending} pending, ${paymentCounts.failed} failed, and ${paymentCounts.other} other or unknown registrations`}>
        <span className="is-paid" style={{ width: `${registrations.length ? (paymentCounts.paid / registrations.length) * 100 : 0}%` }} />
        <span className="is-pending" style={{ width: `${registrations.length ? (paymentCounts.pending / registrations.length) * 100 : 0}%` }} />
        <span className="is-failed" style={{ width: `${registrations.length ? (paymentCounts.failed / registrations.length) * 100 : 0}%` }} />
        <span className="is-other" style={{ width: `${registrations.length ? (paymentCounts.other / registrations.length) * 100 : 0}%` }} />
      </div>

      <div className="registration-controls">
        <label className="registration-search">
          <i className="bi bi-search" aria-hidden="true" />
          <input type="search" value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search member, team or tournament…" aria-label="Search tournament registrations" />
        </label>
        <div className="registration-status-filter" role="group" aria-label="Filter registrations by payment status">
          {paymentStates.map((state) => (
            <button type="button" key={state} aria-pressed={paymentFilter === state} className={paymentFilter === state ? "is-active" : ""} onClick={() => setPaymentFilter(state)}>
              {state === "all" ? "All entries" : state}<strong>{paymentCounts[state]}</strong>
            </button>
          ))}
        </div>
      </div>

      <div className="registration-workbench">
        <aside className="registration-tournament-groups" aria-label="Registrations grouped by tournament">
          {[...grouped].map(([tournamentName, teams]) => (
            <section className="registration-tournament-group" key={tournamentName}>
              <header><span>{tournamentName}</span><strong>{[...teams.values()].reduce((sum, entries) => sum + entries.length, 0).toString().padStart(2, "0")}</strong></header>
              {[...teams].map(([teamName, entries]) => (
                <div className="registration-team-group" key={`${tournamentName}-${teamName}`}>
                  <div className="registration-team-label"><span>{teamName}</span><small>{entries.length} {entries.length === 1 ? "entry" : "entries"}</small></div>
                  {entries.map((entry) => (
                    <button type="button" key={entry.registration_id} aria-pressed={selected?.registration_id === entry.registration_id} className={`registration-row${selected?.registration_id === entry.registration_id ? " is-selected" : ""}`} onClick={() => setSelectedId(entry.registration_id)}>
                      <span className="registration-avatar">{initials(entry.member_name)}</span>
                      <span className="registration-row-copy"><strong>{entry.member_name}</strong><small>{entry.team_name || "Individual entry"}</small></span>
                      <span className={`registration-status-dot ${paymentTone(entry.payment_status)}`} aria-label={entry.payment_status || "Unknown status"} />
                    </button>
                  ))}
                </div>
              ))}
            </section>
          ))}
          {!filtered.length ? <div className="registration-empty"><strong>No matching entries</strong><span>Clear the search or payment filter.</span><button type="button" onClick={() => { onSearchChange(""); setPaymentFilter("all"); }}>Clear filters</button></div> : null}
        </aside>

        {selected ? (
          <article className="registration-detail" aria-live="polite" aria-atomic="true">
            <header><span>ENTRY FILE / #{String(selected.registration_id).padStart(3, "0")}</span><span className={`registration-status-pill ${paymentTone(selected.payment_status)}`}>{selected.payment_status || "Unknown"}</span></header>
            <div className="registration-player-mark" aria-hidden="true">{initials(selected.member_name)}</div>
            <p className="registration-detail-kicker">{selected.tournament_name} / TOURNAMENT ENTRY</p>
            <h2>{selected.member_name}</h2>
            <div className="registration-detail-facts">
              <div><span>ENTRY TYPE</span><strong>{selected.team_name || "Individual"}</strong></div>
              <div><span>REGISTERED</span><strong>{formatDate(selected.registration_date)}</strong></div>
              <div><span>PAYMENT</span><strong>{selected.payment_status || "Not recorded"}</strong></div>
              <div><span>RESULT</span><strong>{selected.result || "No result recorded"}</strong></div>
            </div>
            <div className="registration-detail-actions">
              <Link to="/tournaments">Open tournaments <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
              <span>Only recorded entry details are shown.</span>
            </div>
          </article>
        ) : (
          <article className="registration-detail registration-detail-empty">
            <span className="registration-detail-kicker">TOURNAMENT ENTRIES</span>
            <h2>No registration selected</h2>
            <p>Choose an entry from the tournament list to inspect its recorded details.</p>
          </article>
        )}
      </div>
    </div>
  );
}
