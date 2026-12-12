import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MEMBERSHIP_PLANS } from "@/config/plans";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { SearchBox } from "@/components/ui/SearchBox";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate } from "@/lib/dates";
import { formatCurrency } from "@/lib/utils";
import type { MemberMembership, Membership } from "@/types";

interface MembershipsExplorerProps {
  plans: Membership[];
  subscriptions: MemberMembership[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}

export function MembershipsExplorer({
  plans,
  subscriptions,
  loading,
  error,
  onRetry,
}: MembershipsExplorerProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [selectedRecordId, setSelectedRecordId] = useState<number | null>(null);
  const matchingSubscriptions = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return subscriptions
      .filter((record) =>
        !needle ||
        `${record.member_name} ${record.plan_name} ${record.status ?? ""}`
          .toLocaleLowerCase()
          .includes(needle),
      )
      .filter((record) => statusFilter === "all" || record.status === statusFilter)
      .filter((record) => planFilter === "all" || record.plan_name === planFilter)
      .toSorted((a, b) => b.joining_date.localeCompare(a.joining_date));
  }, [planFilter, query, statusFilter, subscriptions]);
  const selected =
    matchingSubscriptions.find((record) => record.record_id === selectedRecordId) ??
    matchingSubscriptions[0] ??
    null;
  const planCounts = useMemo(
    () =>
      new Map(
        plans.map((plan) => [
          plan.plan_name,
          subscriptions.filter((record) => record.plan_name === plan.plan_name).length,
        ]),
      ),
    [plans, subscriptions],
  );
  const activeCount = subscriptions.filter((item) => item.status === "active").length;
  const pendingCount = subscriptions.filter((item) => item.status === "pending").length;
  const expiredCount = subscriptions.filter((item) => item.status === "expired").length;
  const planPresentation = plans.toSorted((a, b) => {
    const order = ["Bronze", "Silver", "Gold"];
    return order.indexOf(a.plan_name) - order.indexOf(b.plan_name);
  });

  if (loading) return <LoadingState label="Loading memberships and subscriptions…" />;
  if (error) {
    return (
      <ErrorState
        message="We couldn’t load membership records."
        onRetry={onRetry}
      />
    );
  }

  return (
    <div className="membership-center">
      <section className="membership-overview" aria-label="Subscription status summary">
        <div><span>SUBSCRIPTION RECORDS</span><strong>{subscriptions.length}</strong></div>
        <div><span>ACTIVE</span><strong>{activeCount}</strong></div>
        <div><span>PENDING</span><strong>{pendingCount}</strong></div>
        <div><span>EXPIRED</span><strong>{expiredCount}</strong></div>
      </section>

      <section className="membership-plan-section" aria-labelledby="membership-plan-heading">
        <header className="membership-section-heading">
          <div>
            <span>CLUB ACCESS</span>
            <h2 id="membership-plan-heading">Membership plans</h2>
          </div>
          <p>Recorded plan prices, durations, and configured benefits.</p>
        </header>
        <div className="membership-plan-grid">
          {planPresentation.map((plan, index) => {
            const configured = MEMBERSHIP_PLANS.find(
              (item) => item.name === plan.plan_name,
            );
            const selectedPlan = planFilter === plan.plan_name;
            return (
              <button
                type="button"
                key={plan.membership_id}
                aria-pressed={selectedPlan}
                className={`membership-plan-card plan-${plan.plan_name.toLowerCase()}${selectedPlan ? " is-selected" : ""}`}
                onClick={() => setPlanFilter(selectedPlan ? "all" : plan.plan_name)}
              >
                <span className="membership-plan-index">{String(index + 1).padStart(2, "0")}</span>
                <span className="membership-plan-topline">
                  <strong>{plan.plan_name}</strong>
                  <span>{configured?.badge ?? "CLUB PLAN"}</span>
                </span>
                <span className="membership-plan-price">
                  {formatCurrency(plan.fees)}<small> / {plan.duration} days</small>
                </span>
                <span className="membership-plan-count">
                  {planCounts.get(plan.plan_name) ?? 0} linked subscription records
                </span>
                {configured ? (
                  <span className="membership-plan-benefits">
                    {configured.perks.map((perk) => <small key={perk}>{perk}</small>)}
                  </span>
                ) : null}
                <span className="membership-plan-action">
                  {selectedPlan ? "Clear plan filter" : "View linked subscriptions"}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="membership-workbench" aria-label="Member subscriptions">
        <div className="membership-subscription-index">
          <header>
            <div><span>MEMBER ACCOUNTS</span><strong>Subscriptions</strong></div>
            <Link to="/payments">Payment review</Link>
          </header>
          <div className="membership-subscription-filters">
            <SearchBox
              value={query}
              onChange={setQuery}
              placeholder="Search member or plan…"
              label="Search subscriptions"
            />
            <label>
              <span>STATUS</span>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="expired">Expired</option>
              </select>
            </label>
          </div>
          <div className="membership-subscription-list" role="group" aria-label="Filtered member subscriptions">
            {matchingSubscriptions.map((record, index) => (
              <button
                key={record.record_id}
                type="button"
                aria-pressed={selected?.record_id === record.record_id}
                className={`membership-subscription-row${selected?.record_id === record.record_id ? " is-selected" : ""}`}
                onClick={() => setSelectedRecordId(record.record_id)}
              >
                <span className="membership-subscription-index">{String(index + 1).padStart(2, "0")}</span>
                <span className="membership-subscription-copy">
                  <strong>{record.member_name}</strong>
                  <small>{record.plan_name} · joined {formatDate(record.joining_date)}</small>
                </span>
                <StatusBadge status={record.status ?? "unknown"}>{record.status ?? "Unknown"}</StatusBadge>
              </button>
            ))}
            {!matchingSubscriptions.length ? (
              <div className="membership-empty" role="status">
                <strong>No matching subscriptions</strong>
                <span>Clear the search or choose another plan or status.</span>
              </div>
            ) : null}
          </div>
        </div>

        {selected ? (
          <article className="membership-subscription-detail" aria-live="polite" aria-atomic="true">
            <header><span>SUBSCRIPTION FILE / #{String(selected.record_id).padStart(3, "0")}</span><StatusBadge status={selected.status ?? "unknown"}>{selected.status ?? "Unknown"}</StatusBadge></header>
            <p className="membership-detail-plan">{selected.plan_name} membership</p>
            <h2 key={selected.record_id}>{selected.member_name}</h2>
            <div className="membership-detail-facts">
              <div><span>PLAN FEE</span><strong>{formatCurrency(selected.amount)}</strong></div>
              <div><span>JOINED</span><strong>{formatDate(selected.joining_date)}</strong></div>
              <div><span>EXPIRES</span><strong>{formatDate(selected.expiry_date)}</strong></div>
              <div><span>PLAN DURATION</span><strong>{plans.find((plan) => plan.plan_name === selected.plan_name)?.duration ?? "—"} days</strong></div>
            </div>
            <p className="membership-detail-note">Subscription and payment status are shown from the linked club records.</p>
          </article>
        ) : (
          <article className="membership-subscription-detail membership-detail-empty" role="status">
            <h2>No subscription selected</h2>
            <p>Choose a member record to view its plan dates and recorded payment status.</p>
          </article>
        )}
      </section>
    </div>
  );
}
