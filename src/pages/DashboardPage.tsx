import { Link } from "react-router-dom";
import { Panel } from "@/components/ui/Panel";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { useAuth } from "@/features/auth/AuthContext";
import { useDashboardQuery } from "@/hooks/queries";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { formatCurrency } from "@/lib/utils";
import { formatDate, formatTime } from "@/lib/dates";

export default function DashboardPage() {
  useDocumentTitle("Dashboard");
  const { user, isStaff } = useAuth();
  const query = useDashboardQuery();
  if (query.isLoading) return <LoadingState label="Loading club overview…" />;
  if (query.isError || !query.data)
    return (
      <ErrorState
        message="We couldn’t load the club dashboard."
        onRetry={() => void query.refetch()}
      />
    );
  const data = query.data;

  return (
    <>
      <div className="stat-grid">
        {isStaff ? (
          <StatCard
            icon="bi bi-people-fill"
            value={data.counts.members}
            label="Members"
            tone={1}
          />
        ) : null}
        <StatCard
          icon="bi bi-person-badge-fill"
          value={data.counts.coaches}
          label="Coaches"
          tone={2}
        />
        <StatCard
          icon="bi bi-person-workspace"
          value={data.counts.staff}
          label="Staff"
          tone={3}
        />
        <StatCard
          icon="bi bi-dribbble"
          value={data.counts.sports}
          label="Sports"
          tone={6}
        />
        <StatCard
          icon="bi bi-calendar2-week-fill"
          value={data.counts.sessions}
          label="Sessions"
          tone={4}
        />
        <StatCard
          icon="bi bi-award-fill"
          value={data.counts.tournaments}
          label="Tournaments"
          tone={5}
        />
      </div>
      {isStaff ? (
        <div className="stat-card mb-4">
          <div className="stat-icon i-4">
            <i className="bi bi-cash-stack" aria-hidden="true" />
          </div>
          <div>
            <div className="stat-value">
              {formatCurrency(data.totalRevenue)}
            </div>
            <div className="stat-label">Total revenue collected</div>
          </div>
        </div>
      ) : null}

      <div className="grid-2">
        <Panel
          title="Upcoming Training Sessions"
          icon="bi bi-calendar-event"
          flush
        >
          {data.upcomingSessions.length ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Sport</th>
                    <th>Coach</th>
                    <th>Date</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {data.upcomingSessions.map((session) => (
                    <tr key={session.session_id}>
                      <td>
                        <strong>{session.sport_name}</strong>
                      </td>
                      <td>{session.coach_name}</td>
                      <td>{formatDate(session.session_date)}</td>
                      <td>{formatTime(session.session_time, false)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon="bi bi-calendar-x"
              title="No upcoming sessions"
              description="The training schedule is clear for now."
            />
          )}
        </Panel>

        {isStaff ? (
          <Panel title="Recent Payments" icon="bi bi-receipt" flush>
            {data.recentPayments.length ? (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Amount</th>
                      <th>Mode</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentPayments.map((payment) => (
                      <tr key={payment.payment_id}>
                        <td>{payment.member_name}</td>
                        <td>{formatCurrency(payment.amount)}</td>
                        <td>
                          <StatusBadge status="info">
                            {payment.payment_mode}
                          </StatusBadge>
                        </td>
                        <td>{formatDate(payment.payment_date)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                icon="bi bi-cash-coin"
                title="No payments recorded yet"
              />
            )}
          </Panel>
        ) : (
          <Panel title="My Membership & Payments" icon="bi bi-shield-check">
            <p className="mb-3">
              Signed in as <strong>{user?.username}</strong> (Member account).
            </p>
            {data.mySubscriptions.length ? (
              <div className="mb-4">
                <div className="mb-2 small fw-semibold text-muted text-uppercase">
                  My Plans
                </div>
                {data.mySubscriptions.map((subscription) => (
                  <div
                    key={subscription.record_id}
                    className="d-flex justify-content-between align-items-center gap-3 border-bottom py-2"
                  >
                    <div>
                      <strong>{subscription.plan_name}</strong>
                      <div className="small text-muted">
                        {formatDate(subscription.joining_date)} –{" "}
                        {formatDate(subscription.expiry_date)}
                      </div>
                    </div>
                    <StatusBadge status={subscription.status}>
                      {formatCurrency(subscription.amount)} ·{" "}
                      {subscription.status}
                    </StatusBadge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="small text-muted">
                You don’t have a membership yet. Pick a plan to get started.
              </p>
            )}
            {data.myPayments.length ? (
              <div className="mb-4">
                <div className="mb-2 small fw-semibold text-muted text-uppercase">
                  Your Receipts
                </div>
                {data.myPayments.map((payment) => (
                  <div
                    key={payment.payment_id}
                    className="d-flex justify-content-between align-items-center gap-3 border-bottom py-2"
                  >
                    <div>
                      <Link
                        to={`/receipt/${encodeURIComponent(payment.receipt_no)}`}
                      >
                        <code>{payment.receipt_no}</code>
                      </Link>
                      <span className="small text-muted ms-1">
                        · {payment.payment_mode} ·{" "}
                        {formatDate(payment.payment_date)}
                      </span>
                    </div>
                    <StatusBadge status={payment.payment_status}>
                      {formatCurrency(payment.amount)} ·{" "}
                      {payment.payment_status}
                    </StatusBadge>
                  </div>
                ))}
              </div>
            ) : null}
            <div className="d-flex flex-wrap gap-2">
              {[
                ["bronze", "Bronze · ₹10"],
                ["silver", "Silver · ₹25"],
                ["gold", "Gold · ₹50"],
              ].map(([slug, label]) => (
                <Link
                  className="btn btn-accent"
                  to={`/checkout/${slug}`}
                  key={slug}
                >
                  {label}
                </Link>
              ))}
            </div>
          </Panel>
        )}
      </div>
    </>
  );
}
