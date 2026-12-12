import { useState } from "react";
import { formatCurrency } from "@/lib/utils";
import type { Staff } from "@/types";
import { SearchBox } from "@/components/ui/SearchBox";

function roleIcon(role: string) {
  const normalized = role.toLowerCase();
  if (normalized.includes("physio")) return "bi-heart-pulse";
  if (normalized.includes("facility")) return "bi-building-gear";
  if (normalized.includes("ground")) return "bi-tree";
  if (normalized.includes("front desk")) return "bi-headset";
  if (normalized.includes("security")) return "bi-shield-check";
  return "bi-person-workspace";
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

export function StaffExplorer({ staff, search, onSearchChange }: {
  staff: Staff[];
  search: string;
  onSearchChange: (value: string) => void;
}) {
  const [roleFilter, setRoleFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const needle = search.trim().toLocaleLowerCase();
  const roles = [...new Set(staff.map((person) => person.role))].sort((a, b) => a.localeCompare(b));
  const matching = staff.filter((person) =>
    !needle || `${person.name} ${person.role}`.toLocaleLowerCase().includes(needle),
  );
  const filtered = matching.filter((person) => roleFilter === "all" || person.role === roleFilter);
  const selected = filtered.find((person) => person.staff_id === selectedId) || filtered[0] || null;
  const roleCounts = new Map<string, number>();
  staff.forEach((person) => roleCounts.set(person.role, (roleCounts.get(person.role) || 0) + 1));
  const groupedStaff = new Map<string, Staff[]>();
  filtered
    .toSorted((a, b) => a.role.localeCompare(b.role) || a.name.localeCompare(b.name))
    .forEach((person) => {
      const group = groupedStaff.get(person.role) || [];
      group.push(person);
      groupedStaff.set(person.role, group);
    });
  const maxRoleCount = Math.max(1, ...roleCounts.values());

  return (
    <div className="staff-command">
      <div className="staff-summary-strip">
        <div><span>PERSONNEL FILES</span><strong>{staff.length}</strong></div>
        <div><span>ROLE GROUPS</span><strong>{roles.length}</strong></div>
        <div><span>FILTERED RESULTS</span><strong>{filtered.length}</strong></div>
      </div>
      <div className="staff-controls">
        <SearchBox value={search} onChange={onSearchChange} placeholder="Search names or roles…" label="Search staff directory" />
        <label><span>ROLE</span><select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}><option value="all">All roles</option>{roles.map((role) => <option key={role} value={role}>{role}</option>)}</select></label>
      </div>
      <div className="staff-workbench">
        <aside className="staff-roster" aria-label="Club personnel">
          <div className="staff-roster-heading"><span>ROLE / PERSONNEL</span><span>{filtered.length.toString().padStart(2, "0")}</span></div>
          {[...groupedStaff].map(([role, people]) => (
            <section className="staff-roster-group" key={role}>
              <div className="staff-roster-group-head"><i className={`bi ${roleIcon(role)}`} aria-hidden="true" /><span>{role}</span><strong>{people.length.toString().padStart(2, "0")}</strong></div>
              {people.map((person, index) => (
                <button key={person.staff_id} type="button" aria-pressed={selected?.staff_id === person.staff_id} className={`staff-roster-item${selected?.staff_id === person.staff_id ? " is-selected" : ""}`} onClick={() => setSelectedId(person.staff_id)}>
                  <span className="staff-roster-index">{String(index + 1).padStart(2, "0")}</span>
                  <span className="staff-roster-avatar">{initials(person.name)}</span>
                  <span className="staff-roster-copy"><strong>{person.name}</strong><small>{person.role}</small></span>
                  <i className={`bi ${roleIcon(person.role)}`} aria-hidden="true" />
                </button>
              ))}
            </section>
          ))}
          {!filtered.length ? <div className="staff-roster-empty">No personnel match these filters.</div> : null}
          <div className="staff-role-distribution">
            <div className="staff-role-distribution-head"><span>ROLE DISTRIBUTION</span><small>current records</small></div>
            {roles.map((role) => {
              const count = roleCounts.get(role) || 0;
              return <div className="staff-role-bar-row" key={role}><span>{role}</span><div><i style={{ transform: `scaleX(${count / maxRoleCount})` }} /></div><strong>{count}</strong></div>;
            })}
          </div>
        </aside>

        {selected ? (
          <article className="staff-profile" aria-live="polite" aria-atomic="true">
            <header><span>STAFF FILE / #{String(selected.staff_id).padStart(3, "0")}</span><span>CLUB PERSONNEL</span></header>
            <div className="staff-profile-hero">
              <div className="staff-profile-mark"><i className={`bi ${roleIcon(selected.role)}`} aria-hidden="true" /><span>{initials(selected.name)}</span></div>
              <div><p>{selected.role}</p><h2 key={selected.staff_id}>{selected.name}</h2><span>Assigned role / {selected.role}</span></div>
            </div>
            <div className="staff-profile-fields">
              <div><span>GENDER</span><strong>{selected.gender}</strong></div>
              <div><span>PHONE</span><a href={`tel:${selected.phone}`}>{selected.phone}</a></div>
              <div><span>EMAIL</span>{selected.email ? <a href={`mailto:${selected.email}`}>{selected.email}</a> : <strong>Not recorded</strong>}</div>
              <div><span>SALARY</span><strong>{formatCurrency(selected.salary)}</strong></div>
            </div>
            <p className="staff-profile-note">Contact and compensation details are visible to authorized staff accounts only.</p>
          </article>
        ) : (
          <article className="staff-profile staff-profile-empty"><h2>No staff member selected</h2><p>Choose a personnel record to inspect its listed details.</p></article>
        )}
      </div>
    </div>
  );
}
