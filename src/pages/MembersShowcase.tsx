import { useMemo, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { SearchBox } from "@/components/ui/SearchBox";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  useAttendanceQuery,
  useMemberMembershipsQuery,
  usePaymentsQuery,
  useRegistrationsQuery,
  useSessionsQuery,
} from "@/hooks/queries";
import { formatDate, formatTime } from "@/lib/dates";
import { formatCurrency } from "@/lib/utils";
import type { Member } from "@/types";
import {
  buildMemberDirectoryIndex,
  filterAndSortMembers,
  type MemberMembershipFilter,
  type MemberSort,
} from "./memberDirectory";

interface MembersShowcaseProps {
  members: Member[];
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
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function memberLabel(id: number) {
  return `#${String(id).padStart(4, "0")}`;
}

export function MembersShowcase({
  members,
  search,
  onSearchChange,
  loading,
  error,
  onRetry,
}: MembersShowcaseProps) {
  const membershipsQuery = useMemberMembershipsQuery();
  const attendanceQuery = useAttendanceQuery();
  const sessionsQuery = useSessionsQuery();
  const registrationsQuery = useRegistrationsQuery();
  const paymentsQuery = usePaymentsQuery();
  const [sportFilter, setSportFilter] = useState("all");
  const [membershipFilter, setMembershipFilter] =
    useState<MemberMembershipFilter>("all");
  const [sort, setSort] = useState<MemberSort>("name-asc");
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);

  const directoryIndex = useMemo(
    () =>
      buildMemberDirectoryIndex(
        attendanceQuery.data ?? [],
        sessionsQuery.data ?? [],
        membershipsQuery.data ?? [],
      ),
    [attendanceQuery.data, sessionsQuery.data, membershipsQuery.data],
  );
  const visibleMembers = useMemo(
    () =>
      filterAndSortMembers(members, directoryIndex, {
        query: search,
        sport: sportFilter,
        membershipStatus: membershipFilter,
        sort,
      }),
    [directoryIndex, members, membershipFilter, search, sort, sportFilter],
  );
  const selectedMember =
    visibleMembers.find((member) => member.member_id === selectedMemberId) ??
    visibleMembers[0] ??
    null;
  const sportOptions = [
    ...new Set([...directoryIndex.sportsByMember.values()].flat()),
  ].toSorted((a, b) => a.localeCompare(b));
  const activePassCount = visibleMembers.filter(
    (member) =>
      directoryIndex.latestMembershipByMember.get(member.member_id)?.status ===
      "active",
  ).length;

  const selectedAttendance = selectedMember
      ? (attendanceQuery.data ?? [])
        .filter((record) => record.member_id === selectedMember.member_id)
        .toSorted((a, b) =>
          b.attendance_date.localeCompare(a.attendance_date) ||
          b.attendance_id - a.attendance_id,
        )
    : [];
  const selectedMemberships = selectedMember
    ? (directoryIndex.membershipsByMember.get(selectedMember.member_id) ?? [])
        .toSorted((a, b) => b.joining_date.localeCompare(a.joining_date))
    : [];
  const selectedRegistrations = selectedMember
    ? (registrationsQuery.data ?? [])
        .filter((record) => record.member_id === selectedMember.member_id)
        .toSorted((a, b) => b.registration_date.localeCompare(a.registration_date))
    : [];
  const selectedPayments = selectedMember
    ? (paymentsQuery.data ?? [])
        .filter((record) => record.member_id === selectedMember.member_id)
        .toSorted((a, b) => b.payment_date.localeCompare(a.payment_date))
    : [];
  const selectedSports = selectedMember
    ? directoryIndex.sportsByMember.get(selectedMember.member_id) ?? []
    : [];

  if (loading) return <LoadingState label="Loading the member directory…" />;
  if (error) {
    return (
      <ErrorState
        message="We couldn’t load the member directory."
        onRetry={onRetry}
      />
    );
  }

  return (
    <div className="member-directory">
      <div className="member-directory-tools">
        <SearchBox
          value={search}
          onChange={onSearchChange}
          placeholder="Search members, email, or phone…"
          label="Search member directory"
        />
        <label>
          <span>SPORT IN ATTENDANCE</span>
          <select
            value={sportFilter}
            onChange={(event) => setSportFilter(event.target.value)}
          >
            <option value="all">All recorded sports</option>
            {sportOptions.map((sport) => (
              <option key={sport} value={sport}>
                {sport}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>MEMBERSHIP</span>
          <select
            value={membershipFilter}
            onChange={(event) =>
              setMembershipFilter(event.target.value as MemberMembershipFilter)
            }
          >
            <option value="all">All records</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="expired">Expired</option>
            <option value="none">No membership</option>
          </select>
        </label>
        <label>
          <span>SORT</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as MemberSort)}
          >
            <option value="name-asc">Name A–Z</option>
            <option value="name-desc">Name Z–A</option>
            <option value="member-id">Member ID</option>
          </select>
        </label>
      </div>

      <div className="member-directory-summary" aria-label="Directory summary">
        <div>
          <span>MEMBERS IN VIEW</span>
          <strong>{visibleMembers.length.toString().padStart(2, "0")}</strong>
        </div>
        <div>
          <span>ACTIVE PASSES</span>
          <strong>{membershipsQuery.isLoading || membershipsQuery.isError ? "—" : activePassCount.toString().padStart(2, "0")}</strong>
        </div>
        <div>
          <span>ATTENDANCE RECORDS</span>
          <strong>{attendanceQuery.isLoading || attendanceQuery.isError ? "—" : (attendanceQuery.data ?? []).length.toString().padStart(2, "0")}</strong>
        </div>
      </div>

      {visibleMembers.length ? (
        <div className="member-directory-workbench">
          <section className="member-roster" aria-label="Member profiles">
            <header className="member-roster-heading">
              <span>CLUB MEMBERS</span>
              <span>{visibleMembers.length.toString().padStart(2, "0")} RECORDS</span>
            </header>
            <div className="member-roster-grid">
              {visibleMembers.map((member, index) => {
                const sports =
                  directoryIndex.sportsByMember.get(member.member_id) ?? [];
                const membership = directoryIndex.latestMembershipByMember.get(
                  member.member_id,
                );
                const selected = member.member_id === selectedMember?.member_id;
                return (
                  <button
                    key={member.member_id}
                    type="button"
                    aria-pressed={selected}
                    className={`member-roster-card${selected ? " is-selected" : ""}`}
                    style={{ "--member-order": Math.min(index, 8) } as CSSProperties}
                    onClick={() => setSelectedMemberId(member.member_id)}
                  >
                    <span className="member-card-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="member-card-portrait" aria-hidden="true">
                      <span>{initials(member.name)}</span>
                    </span>
                    <span className="member-card-copy">
                      <strong>{member.name}</strong>
                      <small>{memberLabel(member.member_id)}</small>
                    </span>
                    <span className="member-card-meta">
                      <span>{sports.length ? sports.join(" / ") : "No attendance linked"}</span>
                      <StatusBadge status={membership?.status ?? "unassigned"}>
                        {membership?.plan_name ?? "No pass"}
                      </StatusBadge>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {selectedMember ? (
            <aside
              className="member-profile"
              aria-label={`${selectedMember.name} member profile`}
              aria-live="polite"
              aria-atomic="true"
            >
              <header className="member-profile-heading">
                <span>MEMBER FILE / {memberLabel(selectedMember.member_id)}</span>
                <span>STAFF DIRECTORY</span>
              </header>
              <div className="member-profile-hero">
                <div className="member-profile-mark" aria-hidden="true">
                  <span>{initials(selectedMember.name)}</span>
                </div>
                <div>
                  <p>CLUB MEMBER</p>
                  <h2 key={selectedMember.member_id}>{selectedMember.name}</h2>
                  <span>
                    {selectedMember.age} years · {selectedMember.gender}
                  </span>
                </div>
              </div>

              <section className="member-profile-section" aria-labelledby="member-contact-title">
                <div className="member-profile-section-head">
                  <h3 id="member-contact-title">Contact details</h3>
                  <span>STAFF ACCESS</span>
                </div>
                <dl className="member-contact-grid">
                  <div>
                    <dt>PHONE</dt>
                    <dd><a href={`tel:${selectedMember.phone}`}>{selectedMember.phone}</a></dd>
                  </div>
                  <div>
                    <dt>EMAIL</dt>
                    <dd>{selectedMember.email ? <a href={`mailto:${selectedMember.email}`}>{selectedMember.email}</a> : "Not recorded"}</dd>
                  </div>
                  <div className="member-contact-address">
                    <dt>ADDRESS</dt>
                    <dd>{selectedMember.address || "Not recorded"}</dd>
                  </div>
                </dl>
              </section>

              <section className="member-profile-section" aria-labelledby="member-pass-title">
                <div className="member-profile-section-head">
                  <h3 id="member-pass-title">Membership history</h3>
                  <Link to="/memberships">Manage memberships</Link>
                </div>
                {membershipsQuery.isLoading ? (
                  <p className="member-association-empty">Loading membership records…</p>
                ) : membershipsQuery.isError ? (
                  <p className="member-association-empty">Membership history could not be loaded.</p>
                ) : selectedMemberships.length ? (
                  <div className="member-association-list">
                    {selectedMemberships.map((record) => (
                      <div className="member-association-row" key={record.record_id}>
                        <span className={`member-association-mark pass-${record.plan_name.toLowerCase()}`} aria-hidden="true">{record.plan_name.slice(0, 1)}</span>
                        <span className="member-association-copy">
                          <strong>{record.plan_name}</strong>
                          <small>{formatDate(record.joining_date)} — {formatDate(record.expiry_date)}</small>
                        </span>
                        <StatusBadge status={record.status ?? "unknown"}>{record.status ?? "Unknown"}</StatusBadge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="member-association-empty">No membership records are linked to this member.</p>
                )}
              </section>

              <section className="member-profile-section" aria-labelledby="member-activity-title">
                <div className="member-profile-section-head">
                  <h3 id="member-activity-title">Activity and entries</h3>
                  <div className="member-profile-links">
                    <Link to="/attendance">Attendance</Link>
                    <Link to="/registrations">Entries</Link>
                  </div>
                </div>
                <div className="member-activity-summary">
                  <span><strong>{attendanceQuery.isLoading || attendanceQuery.isError ? "—" : selectedAttendance.length}</strong> attendance records</span>
                  <span><strong>{registrationsQuery.isLoading || registrationsQuery.isError ? "—" : selectedRegistrations.length}</strong> tournament entries</span>
                  <span><strong>{paymentsQuery.isLoading || paymentsQuery.isError ? "—" : selectedPayments.length}</strong> payment records</span>
                </div>
                {attendanceQuery.isLoading || sessionsQuery.isLoading ? (
                  <p className="member-association-empty">Loading sports linked to recorded attendance…</p>
                ) : attendanceQuery.isError || sessionsQuery.isError ? (
                  <p className="member-association-empty">Attendance relationships could not be loaded.</p>
                ) : selectedSports.length ? (
                  <p className="member-sports-line">Recorded sports: {selectedSports.join(", ")}</p>
                ) : (
                  <p className="member-association-empty">No sports are linked through recorded attendance.</p>
                )}
                {selectedAttendance.length ? (
                  <div className="member-attendance-list" aria-label="Recent attendance">
                    {selectedAttendance.slice(0, 3).map((record) => (
                      <div key={record.attendance_id}>
                        <span><strong>{record.session_label}</strong><small>{formatDate(record.attendance_date)}{record.check_in_time ? ` · ${formatTime(record.check_in_time)}` : ""}</small></span>
                        <StatusBadge status={record.status}>{record.status}</StatusBadge>
                      </div>
                    ))}
                  </div>
                ) : null}
                {registrationsQuery.isError ? (
                  <p className="member-association-empty">Tournament entry links could not be loaded.</p>
                ) : selectedRegistrations.length ? (
                  <div className="member-association-list member-entry-list">
                    {selectedRegistrations.slice(0, 3).map((record) => (
                      <div className="member-entry-row" key={record.registration_id}>
                        <span><strong>{record.tournament_name}</strong><small>{formatDate(record.registration_date)}{record.team_name ? ` · ${record.team_name}` : ""}</small></span>
                        <StatusBadge status={record.payment_status ?? "unknown"}>{record.payment_status ?? "Unknown"}</StatusBadge>
                      </div>
                    ))}
                  </div>
                ) : null}
                {paymentsQuery.isError ? (
                  <p className="member-association-empty">Payment links could not be loaded.</p>
                ) : selectedPayments.length ? (
                  <div className="member-receipts">
                    {selectedPayments.slice(0, 2).map((payment) => (
                      <Link key={payment.payment_id} to={`/receipt/${encodeURIComponent(payment.receipt_no)}`}>
                        <span><strong>{payment.receipt_no}</strong><small>{formatDate(payment.payment_date)}</small></span>
                        <span>{formatCurrency(payment.amount)}</span>
                      </Link>
                    ))}
                  </div>
                ) : null}
              </section>
            </aside>
          ) : null}
        </div>
      ) : (
        <section className="member-directory-empty" role="status">
          <span>NO MATCHING MEMBER RECORDS</span>
          <h2>Nothing matches these filters.</h2>
          <p>Clear the search or choose another sport or membership status.</p>
          <button
            type="button"
            onClick={() => {
              onSearchChange("");
              setSportFilter("all");
              setMembershipFilter("all");
            }}
          >
            Clear filters
          </button>
        </section>
      )}
    </div>
  );
}
