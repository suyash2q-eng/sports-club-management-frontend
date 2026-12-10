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
  useEquipmentQuery,
  useFacilitiesQuery,
  useMembersQuery,
  useMemberMembershipsQuery,
  useMembershipsQuery,
  usePaymentsQuery,
  useRegistrationsQuery,
  useStaffQuery,
  useSportsQuery,
  useTournamentsQuery,
} from "@/hooks/queries";
import { dataService } from "@/services";
import { formatCurrency } from "@/lib/utils";
import { formatDate } from "@/lib/dates";
import type { ReactNode } from "react";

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
    <div className="table-responsive">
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
  const { search, setSearch, query } = useSearch();
  const result = useMembersQuery(query);
  const rows = result.data || [];
  return (
    <SearchablePanel
      label="Member directory"
      value={search}
      onChange={setSearch}
      rows={rows}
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
  );
}

function CoachesPage() {
  const { search, setSearch, query } = useSearch();
  const result = useCoachesQuery(query);
  const rows = result.data || [];
  return (
    <SearchablePanel
      label="Coaching team"
      value={search}
      onChange={setSearch}
      rows={rows}
      loading={result.isLoading}
      error={result.isError}
      onRetry={() => void result.refetch()}
      emptyTitle="No coaches found"
      rowKey={(item) => item.coach_id}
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
        { label: "Age", render: (item) => item.age },
        { label: "Gender", render: (item) => item.gender },
        { label: "Phone", render: (item) => item.phone },
        { label: "Experience", render: (item) => `${item.experience} yrs` },
      ]}
    />
  );
}

function StaffPage() {
  const { search, setSearch, query } = useSearch();
  const result = useStaffQuery(query);
  const rows = result.data || [];
  return (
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
  );
}

function SportsPage() {
  const { search, setSearch, query } = useSearch();
  const result = useSportsQuery(query);
  const rows = result.data || [];
  return (
    <SearchablePanel
      label="Sports programmes"
      value={search}
      onChange={setSearch}
      rows={rows}
      loading={result.isLoading}
      error={result.isError}
      onRetry={() => void result.refetch()}
      emptyTitle="No sports found"
      rowKey={(item) => item.sport_id}
      columns={[
        {
          label: "Sport",
          render: (item) => personCell(item.sport_name, item.sport_type),
        },
        { label: "Type", render: (item) => item.sport_type },
        {
          label: "Category",
          render: (item) => (
            <StatusBadge status="info">{item.category}</StatusBadge>
          ),
        },
        { label: "Fees", render: (item) => formatCurrency(item.fees) },
        { label: "Duration", render: (item) => `${item.duration} min` },
        { label: "Description", render: (item) => item.description || "—" },
      ]}
    />
  );
}

function FacilitiesPage() {
  const { search, setSearch, query } = useSearch();
  const result = useFacilitiesQuery(query);
  const rows = result.data || [];
  return (
    <SearchablePanel
      label="Club facilities"
      value={search}
      onChange={setSearch}
      rows={rows}
      loading={result.isLoading}
      error={result.isError}
      onRetry={() => void result.refetch()}
      emptyTitle="No facilities found"
      rowKey={(item) => item.facility_id}
      columns={[
        {
          label: "Facility",
          render: (item) => personCell(item.facility_name, item.location),
        },
        { label: "Sport", render: (item) => item.sport_name },
        { label: "Location", render: (item) => item.location },
        { label: "Capacity", render: (item) => item.capacity },
        { label: "Opening", render: (item) => item.opening_time },
        { label: "Closing", render: (item) => item.closing_time },
      ]}
    />
  );
}

function EquipmentPage() {
  const { search, setSearch, query } = useSearch();
  const result = useEquipmentQuery(query);
  const rows = result.data || [];
  return (
    <SearchablePanel
      label="Equipment inventory"
      value={search}
      onChange={setSearch}
      rows={rows}
      loading={result.isLoading}
      error={result.isError}
      onRetry={() => void result.refetch()}
      emptyTitle="No equipment found"
      rowKey={(item) => item.equipment_id}
      columns={[
        {
          label: "Equipment",
          render: (item) =>
            personCell(
              item.equipment_name,
              item.purchase_date
                ? `Purchased ${formatDate(item.purchase_date)}`
                : null,
            ),
        },
        { label: "Sport", render: (item) => item.sport_name },
        { label: "Quantity", render: (item) => item.quantity },
        { label: "Price", render: (item) => formatCurrency(item.price) },
        {
          label: "Condition",
          render: (item) => (
            <StatusBadge status={item.equipment_condition}>
              {item.equipment_condition || "Unknown"}
            </StatusBadge>
          ),
        },
        {
          label: "Purchased",
          render: (item) =>
            item.purchase_date ? formatDate(item.purchase_date) : "—",
        },
      ]}
    />
  );
}

function MembershipsPage() {
  const plans = useMembershipsQuery("");
  const subscriptions = useMemberMembershipsQuery("");
  const planRows = plans.data || [];
  const subscriptionRows = subscriptions.data || [];
  return (
    <>
      <SearchablePanel
        label="Membership plans"
        value=""
        onChange={() => undefined}
        rows={planRows}
        loading={plans.isLoading}
        error={plans.isError}
        onRetry={() => void plans.refetch()}
        emptyTitle="No plans found"
        rowKey={(item) => item.membership_id}
        columns={[
          {
            label: "Plan",
            render: (item) => <strong>{item.plan_name}</strong>,
          },
          { label: "Duration (days)", render: (item) => item.duration },
          { label: "Fees", render: (item) => formatCurrency(item.fees) },
          {
            label: "Start",
            render: (item) =>
              item.start_date ? formatDate(item.start_date) : "—",
          },
          {
            label: "End",
            render: (item) => (item.end_date ? formatDate(item.end_date) : "—"),
          },
          {
            label: "Status",
            render: (item) => <StatusBadge status={item.status} />,
          },
        ]}
      />
      <SearchablePanel
        label="Member subscriptions"
        value=""
        onChange={() => undefined}
        rows={subscriptionRows}
        loading={subscriptions.isLoading}
        error={subscriptions.isError}
        onRetry={() => void subscriptions.refetch()}
        emptyTitle="No subscriptions found"
        rowKey={(item) => item.record_id}
        columns={[
          { label: "Member", render: (item) => personCell(item.member_name) },
          {
            label: "Plan",
            render: (item) => (
              <StatusBadge status={item.plan_name}>
                {item.plan_name}
              </StatusBadge>
            ),
          },
          {
            label: "Joining Date",
            render: (item) => formatDate(item.joining_date),
          },
          {
            label: "Expiry Date",
            render: (item) => formatDate(item.expiry_date),
          },
          { label: "Amount", render: (item) => formatCurrency(item.amount) },
          {
            label: "Status",
            render: (item) => <StatusBadge status={item.status} />,
          },
        ]}
      />
    </>
  );
}

function PaymentsPage() {
  const { search, setSearch, query } = useSearch();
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
        {
          label: "Receipt No",
          render: (item) => (
            <button
              type="button"
              className="btn btn-link p-0 text-decoration-none"
              onClick={() =>
                navigate(`/receipt/${encodeURIComponent(item.receipt_no)}`)
              }
            >
              {item.receipt_no}
            </button>
          ),
        },
        { label: "Member", render: (item) => personCell(item.member_name) },
        { label: "Amount", render: (item) => formatCurrency(item.amount) },
        { label: "Mode", render: (item) => item.payment_mode },
        { label: "Date", render: (item) => formatDate(item.payment_date) },
        {
          label: "Status",
          render: (item) => <StatusBadge status={item.payment_status} />,
        },
        {
          label: "Action",
          render: (item) =>
            item.payment_status === "pending" ? (
              <div className="table-actions">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-success rounded-pill"
                  disabled={busyId === item.payment_id}
                  onClick={() => void setStatus(item.payment_id, "approve")}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger rounded-pill"
                  disabled={busyId === item.payment_id}
                  onClick={() => void setStatus(item.payment_id, "reject")}
                >
                  Reject
                </button>
              </div>
            ) : (
              <span className="text-muted">—</span>
            ),
        },
      ]}
    />
  );
}

function TournamentsPage() {
  const { search, setSearch, query } = useSearch();
  const result = useTournamentsQuery(query);
  const rows = result.data || [];
  return (
    <SearchablePanel
      label="Club tournaments"
      value={search}
      onChange={setSearch}
      rows={rows}
      loading={result.isLoading}
      error={result.isError}
      onRetry={() => void result.refetch()}
      emptyTitle="No tournaments found"
      rowKey={(item) => item.tournament_id}
      columns={[
        {
          label: "Tournament",
          render: (item) =>
            personCell(
              item.tournament_name,
              `${formatDate(item.start_date)} – ${formatDate(item.end_date)}`,
            ),
        },
        {
          label: "Sport",
          render: (item) => (
            <StatusBadge status="info">{item.sport_name}</StatusBadge>
          ),
        },
        { label: "Venue", render: (item) => item.venue },
        { label: "Start", render: (item) => formatDate(item.start_date) },
        { label: "End", render: (item) => formatDate(item.end_date) },
        {
          label: "Entry Fee",
          render: (item) => formatCurrency(item.entry_fee),
        },
      ]}
    />
  );
}

function RegistrationsPage() {
  const { search, setSearch, query } = useSearch();
  const result = useRegistrationsQuery(query);
  const rows = result.data || [];
  return (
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
        {
          label: "Registered",
          render: (item) => formatDate(item.registration_date),
        },
        {
          label: "Payment",
          render: (item) => <StatusBadge status={item.payment_status} />,
        },
        { label: "Result", render: (item) => item.result || "—" },
      ]}
    />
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
