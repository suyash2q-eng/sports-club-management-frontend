import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Panel } from "@/components/ui/Panel";
import { SearchBox } from "@/components/ui/SearchBox";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useAuth } from "@/features/auth/AuthContext";
import { useToast } from "@/components/ui/ToastProvider";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  useCoachesQuery,
  useMembersQuery,
  useMemberMembershipsQuery,
  useMembershipsQuery,
  usePaymentsQuery,
  useRegistrationsQuery,
  useStaffQuery,
  useSportsQuery,
} from "@/hooks/queries";
import { dataService } from "@/services";
import { formatCurrency } from "@/lib/utils";
import { formatDate } from "@/lib/dates";
import type { ReactNode } from "react";
import type { Coach, Member, MemberSummary } from "@/types";
import { CoachShowcase } from "./CoachShowcase";
import { SportExplorer } from "./SportExplorer";
import { FacilitiesExplorer } from "./FacilitiesExplorer";
import { EquipmentExplorer } from "./EquipmentExplorer";
import { TournamentExplorer } from "./TournamentExplorer";
import { RegistrationExplorer } from "./RegistrationExplorer";
import { StaffExplorer } from "./StaffExplorer";
import { MembersShowcase } from "./MembersShowcase";
import { PublicMembersDirectory } from "./PublicMembersDirectory";
import { MembershipsExplorer } from "./MembershipsExplorer";
import { PaymentsExplorer } from "./PaymentsExplorer";

export type DirectoryPageKey =
  | "members"
  | "coaches"
  | "staff"
  | "sports"
  | "facilities"
  | "equipment"
  | "memberships"
  | "payments"
  | "tournaments"
  | "registrations";

interface Column<T> {
  label: string;
  render: (item: T) => ReactNode;
  className?: string;
}

function DataTable<T>({
  rows,
  columns,
  rowKey,
  loading,
  error,
  onRetry,
  emptyTitle,
}: {
  rows: T[];
  columns: Column<T>[];
  rowKey: (item: T) => string | number;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  emptyTitle: string;
}) {
  if (loading) return <LoadingState label="Loading club records…" />;
  if (error)
    return (
      <ErrorState message="We couldn’t load these records." onRetry={onRetry} />
    );
  if (!rows.length)
    return (
      <EmptyState
        title={emptyTitle}
        description="Try changing the search or filters."
      />
    );
  return (
    <div className="directory-table-shell">
      <p className="directory-scroll-cue">Scroll horizontally to see every field <span aria-hidden="true">↔</span></p>
      <div
        className="table-responsive directory-table-scroll"
        role="region"
        aria-label={`${emptyTitle} table; horizontally scroll to see all columns`}
        tabIndex={0}
      >
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.label} className={column.className}>
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((column) => (
                  <td key={column.label} className={column.className}>
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SearchablePanel<T>({
  label,
  value,
  onChange,
  rows,
  columns,
  rowKey,
  loading,
  error,
  onRetry,
  emptyTitle,
  actions,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows: T[];
  columns: Column<T>[];
  rowKey: (item: T) => string | number;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  emptyTitle: string;
  actions?: ReactNode;
}) {
  return (
    <Panel title={label} icon="bi bi-list-ul" flush>
      <div className="page-toolbar px-3 pt-3">
        <SearchBox
          value={value}
          onChange={onChange}
          placeholder={`Search ${label.toLowerCase()}…`}
          label={`Search ${label.toLowerCase()}`}
        />
        <span className="result-count">
          {loading
            ? "Loading…"
            : `${rows.length} ${rows.length === 1 ? "record" : "records"}`}
        </span>
        {actions}
      </div>
      <DataTable
        rows={rows}
        columns={columns}
        rowKey={rowKey}
        loading={loading}
        error={error}
        onRetry={onRetry}
        emptyTitle={emptyTitle}
      />
    </Panel>
  );
}

function useSearch() {
  const [search, setSearch] = useState("");
  return { search, setSearch, query: useDebouncedValue(search, 220) };
}

const personCell = (name: string, subline?: string | null) => (
  <div className="d-flex align-items-center gap-2">
    <span className="avatar">
      {name
        .split(/\s+/)
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()}
    </span>
    <span>
      <strong>{name}</strong>
      {subline ? <small className="d-block text-muted">{subline}</small> : null}
    </span>
  </div>
);

function MembersPage() {
  const { isStaff } = useAuth();
  const { search, setSearch, query } = useSearch();
  const [view, setView] = useState<"directory" | "list">("directory");
  const result = useMembersQuery(query);
  const rows = result.data || [];
  if (!isStaff) {
    const publicRows = rows.filter(
      (member): member is MemberSummary => !("member_id" in member),
    );
    return (
      <PublicMembersDirectory
        members={publicRows}
        search={search}
        onSearchChange={setSearch}
        loading={result.isLoading}
        error={result.isError}
        onRetry={() => void result.refetch()}
      />
    );
  }
  const staffRows = rows.filter((member): member is Member => "member_id" in member);
  return (
    <div className="member-directory-page">
      <div className="member-view-toolbar">
        <div className="member-view-toggle" role="group" aria-label="Members directory view">
          <button
            type="button"
            aria-pressed={view === "directory"}
            className={view === "directory" ? "is-active" : ""}
            onClick={() => setView("directory")}
          >
            <i className="bi bi-person-vcard" aria-hidden="true" /> Directory
          </button>
          <button
            type="button"
            aria-pressed={view === "list"}
            className={view === "list" ? "is-active" : ""}
            onClick={() => setView("list")}
          >
            <i className="bi bi-list-ul" aria-hidden="true" /> List view
          </button>
        </div>
        <span className="member-view-caption">
          {view === "directory" ? "Member profiles · linked club records" : "Source directory · authorized staff fields"}
        </span>
      </div>
      {view === "directory" ? (
        <MembersShowcase
          members={staffRows}
          search={search}
          onSearchChange={setSearch}
          loading={result.isLoading}
          error={result.isError}
          onRetry={() => void result.refetch()}
        />
      ) : (
        <SearchablePanel
          label="Member directory"
          value={search}
          onChange={setSearch}
          rows={staffRows}
          loading={result.isLoading}
          error={result.isError}
          onRetry={() => void result.refetch()}
          emptyTitle="No members found"
          rowKey={(item) => item.member_id}
          columns={[
            {
              label: "Member",
              render: (item) => personCell(item.name, item.email),
            },
            { label: "Age", render: (item) => item.age },
            { label: "Gender", render: (item) => item.gender },
            { label: "Phone", render: (item) => item.phone },
            { label: "Email", render: (item) => item.email || "—" },
            { label: "Address", render: (item) => item.address },
          ]}
        />
      )}
    </div>
  );
}

function CoachesPage() {
  const { search, setSearch, query } = useSearch();
  const [view, setView] = useState<"showcase" | "list">("showcase");
  const result = useCoachesQuery(view === "list" ? query : "");
  const rows = result.data || [];
  return (
    <CoachesDirectoryView
      search={search}
      setSearch={setSearch}
      query={query}
      view={view}
      setView={setView}
      rows={rows}
      loading={result.isLoading}
      error={result.isError}
      onRetry={() => void result.refetch()}
    />
  );
}

function CoachesDirectoryView({
  search,
  setSearch,
  query,
  view,
  setView,
  rows,
  loading,
  error,
  onRetry,
}: {
  search: string;
  setSearch: (value: string) => void;
  query: string;
  view: "showcase" | "list";
  setView: (view: "showcase" | "list") => void;
  rows: Coach[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}) {
  return (
    <div className={`coach-directory-page${view === "list" ? " is-list-view" : ""}`}>
      <div className="coach-view-toolbar">
        <div className="coach-view-toggle" role="group" aria-label="Coach directory view">
          <button
            type="button"
            aria-pressed={view === "showcase"}
            className={view === "showcase" ? "is-active" : ""}
            onClick={() => setView("showcase")}
          >
            <i className="bi bi-person-vcard" aria-hidden="true" /> Showcase
          </button>
          <button
            type="button"
            aria-pressed={view === "list"}
            className={view === "list" ? "is-active" : ""}
            onClick={() => setView("list")}
          >
            <i className="bi bi-list-ul" aria-hidden="true" /> List view
          </button>
        </div>
        <span className="coach-view-caption">
          {view === "showcase" ? "Coach profiles · current club records" : "Source directory · operational fields"}
        </span>
      </div>
      {view === "showcase" ? (
        <CoachShowcase
          coaches={rows}
          search={search}
          onSearchChange={setSearch}
          loading={loading}
          error={error}
          onRetry={onRetry}
        />
      ) : (
        <SearchablePanel
          label="Coaching team"
          value={search}
          onChange={setSearch}
          rows={rows}
          loading={loading}
          error={error}
          onRetry={onRetry}
          emptyTitle="No coaches found"
          rowKey={(item) => item.coach_id}
          actions={<span className="coach-list-source">Current directory records · {query || "all coaches"}</span>}
          columns={[
            {
              label: "Coach",
              render: (item) =>
                personCell(item.name, `${item.experience} years experience`),
            },
            {
              label: "Sport",
              render: (item) => (
                <StatusBadge status="info">{item.sport_name}</StatusBadge>
              ),
            },
            { label: "Experience", render: (item) => `${item.experience} yrs` },
          ]}
        />
      )}
    </div>
  );
}

function StaffPage() {
  const { search, setSearch, query } = useSearch();
  const { isStaff } = useAuth();
  const [view, setView] = useState<"personnel" | "list">("personnel");
  const result = useStaffQuery(view === "list" ? query : "");
  const rows = result.data || [];
  if (!isStaff) {
    return (
      <div className="staff-access-state" role="status">
        <span className="coach-panel-kicker"><span /> RESTRICTED DIRECTORY</span>
        <h2>Staff details are limited to staff accounts.</h2>
        <p>Sign in with an authorized club staff account to view private contact and salary fields.</p>
      </div>
    );
  }
  return (
    <div className="staff-directory-page">
      <div className="staff-view-toggle" role="group" aria-label="Staff directory view">
        <button type="button" aria-pressed={view === "personnel"} className={view === "personnel" ? "is-active" : ""} onClick={() => setView("personnel")}>Personnel</button>
        <button type="button" aria-pressed={view === "list"} className={view === "list" ? "is-active" : ""} onClick={() => setView("list")}>List view</button>
      </div>
      {view === "personnel" ? (
        result.isLoading ? <LoadingState label="Loading personnel records…" />
          : result.isError ? <ErrorState message="We couldn’t load staff records." onRetry={() => void result.refetch()} />
            : <StaffExplorer staff={rows} search={search} onSearchChange={setSearch} />
      ) : (
        <SearchablePanel
          label="Club staff"
          value={search}
          onChange={setSearch}
          rows={rows}
          loading={result.isLoading}
          error={result.isError}
          onRetry={() => void result.refetch()}
          emptyTitle="No staff found"
          rowKey={(item) => item.staff_id}
          columns={[
            { label: "Staff", render: (item) => personCell(item.name, item.email) },
            { label: "Role", render: (item) => item.role },
            { label: "Gender", render: (item) => item.gender },
            { label: "Phone", render: (item) => item.phone },
            { label: "Email", render: (item) => item.email || "—" },
            { label: "Salary", render: (item) => formatCurrency(item.salary) },
          ]}
        />
      )}
    </div>
  );
}

function SportsPage() {
  const { search, setSearch } = useSearch();
  const result = useSportsQuery("");
  const rows = result.data || [];
  return (
    <SportExplorer
      sports={rows}
      search={search}
      onSearchChange={setSearch}
      loading={result.isLoading}
      error={result.isError}
      onRetry={() => void result.refetch()}
    />
  );
}

function FacilitiesPage() {
  return <FacilitiesExplorer />;
}

function EquipmentPage() {
  return <EquipmentExplorer />;
}

function MembershipsPage() {
  const { search, setSearch, query } = useSearch();
  const [view, setView] = useState<"overview" | "list">("overview");
  const plans = useMembershipsQuery(view === "list" ? query : "");
  const subscriptions = useMemberMembershipsQuery(view === "list" ? query : "");
  const planRows = plans.data || [];
  const subscriptionRows = subscriptions.data || [];
  return (
    <div className="membership-page">
      <div className="membership-view-toggle" role="group" aria-label="Membership management view">
        <button type="button" aria-pressed={view === "overview"} className={view === "overview" ? "is-active" : ""} onClick={() => setView("overview")}>Plan overview</button>
        <button type="button" aria-pressed={view === "list"} className={view === "list" ? "is-active" : ""} onClick={() => setView("list")}>List view</button>
      </div>
      {view === "overview" ? (
        <MembershipsExplorer
          plans={planRows}
          subscriptions={subscriptionRows}
          loading={plans.isLoading || subscriptions.isLoading}
          error={plans.isError || subscriptions.isError}
          onRetry={() => { void plans.refetch(); void subscriptions.refetch(); }}
        />
      ) : (
        <>
          <SearchablePanel
            label="Membership plans"
            value={search}
            onChange={setSearch}
            rows={planRows}
            loading={plans.isLoading}
            error={plans.isError}
            onRetry={() => void plans.refetch()}
            emptyTitle="No plans found"
            rowKey={(item) => item.membership_id}
            columns={[
              { label: "Plan", render: (item) => <strong>{item.plan_name}</strong> },
              { label: "Duration (days)", render: (item) => item.duration },
              { label: "Fees", render: (item) => formatCurrency(item.fees) },
              { label: "Start", render: (item) => item.start_date ? formatDate(item.start_date) : "—" },
              { label: "End", render: (item) => item.end_date ? formatDate(item.end_date) : "—" },
              { label: "Status", render: (item) => <StatusBadge status={item.status} /> },
            ]}
          />
          <SearchablePanel
            label="Member subscriptions"
            value={search}
            onChange={setSearch}
            rows={subscriptionRows}
            loading={subscriptions.isLoading}
            error={subscriptions.isError}
            onRetry={() => void subscriptions.refetch()}
            emptyTitle="No subscriptions found"
            rowKey={(item) => item.record_id}
            columns={[
              { label: "Member", render: (item) => personCell(item.member_name) },
              { label: "Plan", render: (item) => <StatusBadge status={item.plan_name}>{item.plan_name}</StatusBadge> },
              { label: "Joining Date", render: (item) => formatDate(item.joining_date) },
              { label: "Expiry Date", render: (item) => formatDate(item.expiry_date) },
              { label: "Amount", render: (item) => formatCurrency(item.amount) },
              { label: "Status", render: (item) => <StatusBadge status={item.status} /> },
            ]}
          />
        </>
      )}
    </div>
  );
}

function PaymentsPage() {
  const { search, setSearch, query } = useSearch();
  const [view, setView] = useState<"review" | "list">("review");
  const result = usePaymentsQuery(query);
  const { user } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [busyId, setBusyId] = useState<number | null>(null);
  const rows = result.data || [];

  async function setStatus(paymentId: number, action: "approve" | "reject") {
    if (!user) return;
    setBusyId(paymentId);
    try {
      await dataService.updatePaymentStatus(paymentId, action, user);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["payments"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
      notify(
        action === "approve" ? "Payment approved." : "Payment rejected.",
        "success",
      );
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not update payment.",
        "error",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="payment-page">
      <div className="payment-view-toggle" role="group" aria-label="Payment management view">
        <button type="button" aria-pressed={view === "review"} className={view === "review" ? "is-active" : ""} onClick={() => setView("review")}>Payment review</button>
        <button type="button" aria-pressed={view === "list"} className={view === "list" ? "is-active" : ""} onClick={() => setView("list")}>List view</button>
      </div>
      {view === "review" ? (
        <PaymentsExplorer
          payments={rows}
          search={search}
          onSearchChange={setSearch}
          loading={result.isLoading}
          error={result.isError}
          busyId={busyId}
          onRetry={() => void result.refetch()}
          onStatus={(paymentId, action) => void setStatus(paymentId, action)}
        />
      ) : (
        <SearchablePanel
          label="Payment records"
          value={search}
          onChange={setSearch}
          rows={rows}
          loading={result.isLoading}
          error={result.isError}
          onRetry={() => void result.refetch()}
          emptyTitle="No payments found"
          rowKey={(item) => item.payment_id}
          columns={[
            { label: "Receipt No", render: (item) => <button type="button" className="btn btn-link p-0 text-decoration-none" onClick={() => navigate(`/receipt/${encodeURIComponent(item.receipt_no)}`)}>{item.receipt_no}</button> },
            { label: "Member", render: (item) => personCell(item.member_name) },
            { label: "Amount", render: (item) => formatCurrency(item.amount) },
            { label: "Mode", render: (item) => item.payment_mode },
            { label: "Date", render: (item) => formatDate(item.payment_date) },
            { label: "Status", render: (item) => <StatusBadge status={item.payment_status} /> },
            {
              label: "Action",
              render: (item) => item.payment_status === "pending" ? (
                <div className="table-actions">
                  <button type="button" className="btn btn-sm btn-outline-success rounded-pill" disabled={busyId === item.payment_id} onClick={() => void setStatus(item.payment_id, "approve")}>Approve</button>
                  <button type="button" className="btn btn-sm btn-outline-danger rounded-pill" disabled={busyId === item.payment_id} onClick={() => void setStatus(item.payment_id, "reject")}>Reject</button>
                </div>
              ) : <span className="text-muted">—</span>,
            },
          ]}
        />
      )}
    </div>
  );
}

function TournamentsPage() {
  return <TournamentExplorer />;
}

function RegistrationsPage() {
  const { search, setSearch, query } = useSearch();
  const [view, setView] = useState<"entries" | "list">("entries");
  const result = useRegistrationsQuery(view === "list" ? query : "");
  const rows = result.data || [];
  return (
    <div className="registration-page">
      <div className="registration-view-toggle" role="group" aria-label="Registration view">
        <button type="button" aria-pressed={view === "entries"} className={view === "entries" ? "is-active" : ""} onClick={() => setView("entries")}>Entry center</button>
        <button type="button" aria-pressed={view === "list"} className={view === "list" ? "is-active" : ""} onClick={() => setView("list")}>List view</button>
      </div>
      {view === "entries" ? (
        <RegistrationExplorer registrations={rows} search={search} onSearchChange={setSearch} loading={result.isLoading} error={result.isError} onRetry={() => void result.refetch()} />
      ) : (
        <SearchablePanel
          label="Tournament entries"
          value={search}
          onChange={setSearch}
          rows={rows}
          loading={result.isLoading}
          error={result.isError}
          onRetry={() => void result.refetch()}
          emptyTitle="No registrations found"
          rowKey={(item) => item.registration_id}
          columns={[
            { label: "Member", render: (item) => personCell(item.member_name) },
            { label: "Tournament", render: (item) => item.tournament_name },
            { label: "Team", render: (item) => item.team_name || "Individual" },
            { label: "Registered", render: (item) => formatDate(item.registration_date) },
            { label: "Payment", render: (item) => <StatusBadge status={item.payment_status} /> },
            { label: "Result", render: (item) => item.result || "—" },
          ]}
        />
      )}
    </div>
  );
}

export default function DirectoryPages({ page }: { page: DirectoryPageKey }) {
  switch (page) {
    case "members":
      return <MembersPage />;
    case "coaches":
      return <CoachesPage />;
    case "staff":
      return <StaffPage />;
    case "sports":
      return <SportsPage />;
    case "facilities":
      return <FacilitiesPage />;
    case "equipment":
      return <EquipmentPage />;
    case "memberships":
      return <MembershipsPage />;
    case "payments":
      return <PaymentsPage />;
    case "tournaments":
      return <TournamentsPage />;
    case "registrations":
      return <RegistrationsPage />;
    default:
      return null;
  }
}
