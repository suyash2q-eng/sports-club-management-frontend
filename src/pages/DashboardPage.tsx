import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { SportDiagram } from "@/components/SportDiagram";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { MEMBERSHIP_PLANS } from "@/config/plans";
import { env } from "@/config/env";
import { useAuth } from "@/features/auth/AuthContext";
import {
  useDashboardQuery,
  useFacilitiesQuery,
  useSessionsQuery,
  useTournamentsQuery,
} from "@/hooks/queries";
import { formatDate, formatDayNumber, formatTimeRange, formatWeekday, getWeekWindow, toISODate } from "@/lib/dates";
import { formatCurrency } from "@/lib/utils";
import { getDailySessionCounts, getSportSessionDistribution } from "./dashboardMetrics";
import type { Facility, TrainingSession } from "@/types";

function AnimatedNumber({ value, reducedMotion }: { value: number; reducedMotion: boolean }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (reducedMotion) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / 620, 1);
      setDisplay(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reducedMotion]);
  return <>{(reducedMotion ? value : display).toLocaleString("en-IN")}</>;
}

function SportMix({ sessions }: { sessions: TrainingSession[] }) {
  const groups = getSportSessionDistribution(sessions);
  const total = groups.reduce((sum, group) => sum + group.sessions, 0);
  const circumference = 2 * Math.PI * 39;
  const colors = [
    "rgb(var(--sc-chart-1))",
    "rgb(var(--sc-chart-2))",
    "rgb(var(--sc-chart-3))",
    "rgb(var(--sc-chart-4))",
    "rgb(var(--sc-chart-5))",
    "rgb(var(--sc-chart-6))",
  ];
  const visibleGroups = groups.slice(0, 4);
  const otherSessions = groups.slice(4).reduce((sum, group) => sum + group.sessions, 0);

  if (!total) {
    return <EmptyState icon="bi bi-dribbble" title="No sessions in this week" description="Choose another week in the training schedule to compare sport activity." />;
  }

  return (
    <div className="command-sport-mix-content">
      <svg className="command-donut" viewBox="0 0 110 110" role="img" aria-label={`${total} scheduled sessions distributed across ${groups.length} sports`}>
        <circle cx="55" cy="55" r="39" fill="none" stroke="var(--line)" strokeWidth="10" />
        {groups.map((group, index) => {
          const length = (group.sessions / total) * circumference;
          const precedingSessions = groups
            .slice(0, index)
            .reduce((sum, preceding) => sum + preceding.sessions, 0);
          const offset = (precedingSessions / total) * circumference;
          return <circle key={group.sport_id} cx="55" cy="55" r="39" fill="none" stroke={colors[index % colors.length]} strokeWidth="10" strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={-offset} transform="rotate(-90 55 55)" />;
        })}
        <text x="55" y="52" textAnchor="middle" className="command-donut-total">{total}</text>
        <text x="55" y="67" textAnchor="middle" className="command-donut-label">SESSIONS</text>
      </svg>
      <ol className="command-sport-legend">
        {visibleGroups.map((group, index) => (
          <li key={group.sport_id}>
            <span className="command-sport-dot" style={{ "--sport-mark": colors[index % colors.length] } as CSSProperties} />
            <span>{group.sport_name}</span>
            <strong>{group.sessions}</strong>
          </li>
        ))}
        {otherSessions ? (
          <li>
            <span className="command-sport-dot" style={{ "--sport-mark": colors[5] } as CSSProperties} />
            <span>Other sports</span><strong>{otherSessions}</strong>
          </li>
        ) : null}
      </ol>
    </div>
  );
}

function FacilityHours({ facility }: { facility: Facility }) {
  const toMinutes = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    return (hours || 0) * 60 + (minutes || 0);
  };
  const start = toMinutes(facility.opening_time);
  const end = toMinutes(facility.closing_time);
  const style = {
    "--hours-start": `${(start / 1440) * 100}%`,
    "--hours-width": `${(Math.max(0, end - start) / 1440) * 100}%`,
  } as CSSProperties;
  return (
    <div className="command-facility-row">
      <div className="command-facility-name">
        <strong>{facility.facility_name}</strong>
        <small>{facility.sport_name} / capacity {facility.capacity}</small>
      </div>
      <div className="command-hours-track" style={style} aria-label={`${facility.facility_name}: listed hours ${facility.opening_time} to ${facility.closing_time}`}>
        <span />
      </div>
      <time>{facility.opening_time}</time>
      <time>{facility.closing_time}</time>
    </div>
  );
}

function FacilityHoursPanel({ facilities }: { facilities: Facility[] }) {
  const visible = facilities.toSorted((a, b) => a.opening_time.localeCompare(b.opening_time)).slice(0, 6);
  return (
    <section className="command-panel command-facility-panel">
      <header className="command-panel-heading">
        <div><span className="command-panel-index">04 / VENUES</span><h3>Operating hours</h3></div>
        <span className="command-facility-count">{visible.length} / {facilities.length}</span>
        <Link to="/facilities">All facilities <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
      </header>
      <p className="command-panel-note">Listed access windows · not live availability</p>
      {visible.length ? visible.map((facility) => <FacilityHours key={facility.facility_id} facility={facility} />) : (
        <EmptyState icon="bi bi-building" title="No facility schedule available" />
      )}
    </section>
  );
}

function MemberPasses({ data }: { data: Awaited<ReturnType<typeof useDashboardQuery>>["data"] extends infer T ? NonNullable<T> : never }) {
  const active = data.mySubscriptions[0];
  return (
    <section className="command-panel command-member-panel">
      <header className="command-panel-heading">
        <div><span className="command-panel-index">06 / MEMBERSHIP</span><h3>{active ? "Your club pass" : "Choose your pass"}</h3></div>
        <Link to="/checkout/bronze">Memberships <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
      </header>
      {active ? (
        <div className={`command-current-pass pass-${active.plan_name.toLowerCase()}`}>
          <div><span>ACTIVE MEMBERSHIP</span><strong>{active.plan_name}</strong></div>
          <StatusBadge status={active.status}>{active.status || "Current"}</StatusBadge>
          <p>{formatDate(active.joining_date)} — {formatDate(active.expiry_date)}</p>
          <strong>{formatCurrency(active.amount)}</strong>
        </div>
      ) : (
        <div className="command-pass-line">
          {MEMBERSHIP_PLANS.map((plan, index) => (
            <Link className={`command-pass pass-${plan.slug}`} to={`/checkout/${plan.slug}`} key={plan.slug}>
              <span>{String(index + 1).padStart(2, "0")} / {plan.badge}</span>
              <strong>{plan.name}</strong>
              <b>₹{plan.displayPrice}<small> / month</small></b>
              <p>{plan.summary}</p>
              <span className="command-pass-action">Select pass <i className="bi bi-arrow-up-right" aria-hidden="true" /></span>
            </Link>
          ))}
        </div>
      )}
      {data.myPayments.length ? (
        <div className="command-receipt-list">
          <span className="command-panel-index">RECENT RECEIPTS</span>
          {data.myPayments.slice(0, 3).map((payment) => (
            <Link key={payment.payment_id} to={`/receipt/${encodeURIComponent(payment.receipt_no)}`}>
              <span><strong>{payment.receipt_no}</strong><small>{formatDate(payment.payment_date)} / {payment.payment_mode}</small></span>
              <StatusBadge status={payment.payment_status}>{formatCurrency(payment.amount)}</StatusBadge>
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export default function DashboardPage() {
  const { user, isStaff } = useAuth();
  const dashboardQuery = useDashboardQuery();
  const relatedDataEnabled = isStaff || env.seedEnabled;
  const week = getWeekWindow();
  const sessionsQuery = useSessionsQuery({ week: week.weekStart }, relatedDataEnabled);
  const tournamentsQuery = useTournamentsQuery("", relatedDataEnabled);
  const facilitiesQuery = useFacilitiesQuery("", relatedDataEnabled);
  const [selectedDay, setSelectedDay] = useState(
    week.todayIndex === null ? week.days[0] : week.days[week.todayIndex],
  );
  const [today] = useState(() => toISODate(new Date()));
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  if (dashboardQuery.isLoading) return <LoadingState label="Loading the club command center…" />;
  if (dashboardQuery.isError || !dashboardQuery.data) {
    return <ErrorState message="We couldn’t load the club dashboard." onRetry={() => void dashboardQuery.refetch()} />;
  }

  const data = dashboardQuery.data;
  const weekSessions = (sessionsQuery.data ?? data.upcomingSessions).filter((session) => week.days.includes(session.session_date));
  const dailyCounts = getDailySessionCounts(weekSessions, week.days);
  const maxDailyCount = Math.max(1, ...dailyCounts);
  const selectedDaySessions = weekSessions
    .filter((session) => session.session_date === selectedDay)
    .toSorted((a, b) => a.session_time.localeCompare(b.session_time));
  const nextTournament = (tournamentsQuery.data || [])
    .filter((tournament) => tournament.end_date >= today)
    .toSorted((a, b) => a.start_date.localeCompare(b.start_date))[0];
  const kpis = isStaff
    ? [
        { label: "Members", value: data.counts.members },
        { label: "Coaches", value: data.counts.coaches },
        { label: "Sports", value: data.counts.sports },
        { label: "Sessions this week", value: weekSessions.length },
        { label: "Upcoming tournaments", value: (tournamentsQuery.data || []).filter((event) => event.end_date >= today).length },
      ]
    : [
        { label: "My memberships", value: data.mySubscriptions.length },
        { label: "My receipts", value: data.myPayments.length },
        { label: "Sessions this week", value: weekSessions.length },
        { label: "Club sports", value: data.counts.sports },
      ];

  return (
    <div className="command-dashboard">
      <header className="command-dashboard-head">
        <div>
          <p className="command-kicker"><span /> CLUB OPERATIONS / {formatDate(today, { weekday: "long", day: "2-digit", month: "long" })}</p>
          <h2>{isStaff ? "The club, in play." : `Welcome back, ${user?.username}.`}</h2>
          <p>{isStaff ? "Training, venues and competitions in one view." : "Your training week, membership and club schedule."}</p>
        </div>
        <div className="command-dashboard-actions">
          <Link to="/sports">Explore sports <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
          <Link className="command-primary-action" to="/sessions">Open schedule <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
        </div>
      </header>

      <section className="command-kpi-strip" aria-label="Club metrics">
        {kpis.map((item, index) => (
          <div className="command-kpi" key={item.label} style={{ "--kpi-order": index } as CSSProperties}>
            <strong><AnimatedNumber value={item.value} reducedMotion={reducedMotion} /></strong>
            <span>{item.label}</span>
          </div>
        ))}
        {isStaff ? (
          <div className="command-kpi command-kpi-revenue">
            <strong>{formatCurrency(data.totalRevenue)}</strong>
            <span>Collected payments</span>
          </div>
        ) : null}
      </section>

      <div className="command-bento">
        <section className="command-panel command-week-panel">
          <header className="command-panel-heading">
            <div><span className="command-panel-index">01 / TRAINING LOAD</span><h3>Weekly activity</h3></div>
            <span className="command-panel-aside">{formatDate(week.weekStart, { year: undefined })} — {formatDate(week.weekEnd, { year: undefined })}</span>
          </header>
          <div className="command-week-chart" role="group" aria-label="Select day to review scheduled sessions">
            {week.days.map((day, index) => {
              const count = dailyCounts[index];
              const style = { "--activity-scale": `${count ? Math.max(.12, count / maxDailyCount) : .025}` } as CSSProperties;
              return (
                <button
                  type="button"
                  key={day}
                  aria-pressed={selectedDay === day}
                  aria-label={`${formatDate(day, { weekday: "long" })}: ${count} scheduled sessions`}
                  className={`command-week-day${selectedDay === day ? " is-selected" : ""}${day === today ? " is-today" : ""}`}
                  onClick={() => setSelectedDay(day)}
                >
                  <strong>{count}</strong>
                  <span className="command-bar-track"><span className="command-bar-fill" style={style} /></span>
                  <small>{formatWeekday(day)} {formatDayNumber(day)}</small>
                </button>
              );
            })}
          </div>
          <div className="command-agenda-head">
            <span>{formatDate(selectedDay, { weekday: "long", day: "2-digit", month: "short" })}</span>
            <span>{selectedDaySessions.length} sessions / {(selectedDaySessions.reduce((sum, session) => sum + session.duration, 0) / 60).toFixed(1)}h</span>
          </div>
          {selectedDaySessions.length ? (
            <div className="command-agenda-list">
              {selectedDaySessions.slice(0, 4).map((session) => (
                <div className="command-agenda-row" key={session.session_id}>
                  <time>{formatTimeRange(session.session_time, session.duration)}</time>
                  <span className="command-agenda-sport">{session.sport_name}</span>
                  <span className="command-agenda-coach">{session.coach_name}</span>
                  <span className="command-agenda-venue">{session.facility_name}</span>
                </div>
              ))}
            </div>
          ) : <p className="command-empty-note">No sessions are recorded for this day.</p>}
        </section>

        <section className="command-panel command-mix-panel">
          <header className="command-panel-heading">
            <div><span className="command-panel-index">02 / PROGRAMMES</span><h3>Sport distribution</h3></div>
            <Link to="/sports">All sports <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
          </header>
          <SportMix sessions={weekSessions} />
          <p className="command-panel-note">Share of sessions scheduled this week</p>
        </section>

        <section className="command-panel command-tournament-panel">
          <header className="command-panel-heading">
            <div><span className="command-panel-index">03 / NEXT COMPETITION</span><h3>On the calendar</h3></div>
            <Link to="/tournaments">Competition center <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
          </header>
          {nextTournament ? (
            <div className="command-event-feature">
              <SportDiagram sport={{ sport_id: nextTournament.sport_id, sport_name: nextTournament.sport_name }} className="command-event-diagram" />
              <div className="command-event-copy">
                <span>{nextTournament.sport_name} / {formatDate(nextTournament.start_date, { weekday: "short", day: "2-digit", month: "short" })}</span>
                <strong>{nextTournament.tournament_name}</strong>
                <small>{nextTournament.venue} / entry {formatCurrency(nextTournament.entry_fee)}</small>
                <Link to="/tournaments">View event details</Link>
              </div>
            </div>
          ) : (
            <EmptyState icon="bi bi-award" title="No upcoming tournament" description="The tournament calendar has no future dates recorded." />
          )}
        </section>

        {facilitiesQuery.data ? <FacilityHoursPanel facilities={facilitiesQuery.data} /> : null}
        {isStaff ? (
          <section className="command-panel command-payment-panel">
            <header className="command-panel-heading">
              <div><span className="command-panel-index">05 / FINANCE</span><h3>Recent payments</h3></div>
              <Link to="/payments">Review payments <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
            </header>
            <div className="command-revenue-line"><span>RECORDED PAYMENT TOTAL</span><strong>{formatCurrency(data.totalRevenue)}</strong></div>
            {data.recentPayments.length ? data.recentPayments.map((payment) => (
              <div className="command-payment-row" key={payment.payment_id}>
                <span><strong>{payment.member_name}</strong><small>{payment.receipt_no} / {formatDate(payment.payment_date)}</small></span>
                <span><StatusBadge status={payment.payment_status}>{payment.payment_status || "Unknown"}</StatusBadge><strong>{formatCurrency(payment.amount)}</strong></span>
              </div>
            )) : <EmptyState title="No recent payments" />}
          </section>
        ) : (
          <MemberPasses data={data} />
        )}
      </div>

      <nav className="command-shortcuts" aria-label="Quick club navigation">
        <span>GO TO</span>
        <Link to="/coaches">Coaching team</Link>
        <Link to="/facilities">Facilities</Link>
        <Link to="/attendance">Attendance</Link>
        <Link to="/tournaments">Tournaments</Link>
      </nav>
    </div>
  );
}
