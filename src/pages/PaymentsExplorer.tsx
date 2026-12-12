import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { SearchBox } from "@/components/ui/SearchBox";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate } from "@/lib/dates";
import { formatCurrency } from "@/lib/utils";
import type { Payment } from "@/types";

interface PaymentsExplorerProps {
  payments: Payment[];
  search: string;
  onSearchChange: (value: string) => void;
  loading: boolean;
  error: boolean;
  busyId: number | null;
  onRetry: () => void;
  onStatus: (paymentId: number, action: "approve" | "reject") => void;
}

function normalizedStatus(payment: Payment) {
  return (payment.payment_status ?? "unknown").toLocaleLowerCase();
}

export function PaymentsExplorer({
  payments,
  search,
  onSearchChange,
  loading,
  error,
  busyId,
  onRetry,
  onStatus,
}: PaymentsExplorerProps) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const needle = search.trim().toLocaleLowerCase();
  const filteredPayments = useMemo(
    () =>
      payments
        .filter((payment) =>
          !needle ||
          `${payment.receipt_no} ${payment.member_name} ${payment.payment_mode} ${payment.payment_status ?? ""}`
            .toLocaleLowerCase()
            .includes(needle),
        )
        .filter((payment) => {
          const status = normalizedStatus(payment);
          if (statusFilter === "successful") return status === "paid" || status === "completed";
          return statusFilter === "all" || status === statusFilter;
        })
        .toSorted((a, b) => b.payment_date.localeCompare(a.payment_date)),
    [needle, payments, statusFilter],
  );
  const selected =
    filteredPayments.find((payment) => payment.payment_id === selectedId) ??
    filteredPayments[0] ??
    null;
  const pendingCount = filteredPayments.filter((payment) => normalizedStatus(payment) === "pending").length;
  const successfulCount = filteredPayments.filter((payment) => {
    const status = normalizedStatus(payment);
    return status === "paid" || status === "completed";
  }).length;
  const failedCount = filteredPayments.filter((payment) => normalizedStatus(payment) === "failed").length;
  const collectedAmount = filteredPayments
    .filter((payment) => {
      const status = normalizedStatus(payment);
      return status === "paid" || status === "completed";
    })
    .reduce((sum, payment) => sum + payment.amount, 0);

  if (loading) return <LoadingState label="Loading payment records…" />;
  if (error) {
    return <ErrorState message="We couldn’t load payments." onRetry={onRetry} />;
  }

  return (
    <div className="payment-center">
      <section className="payment-overview" aria-label="Payment status summary">
        <div><span>RECORDS IN VIEW</span><strong>{filteredPayments.length}</strong></div>
        <div className="is-pending"><span>AWAITING REVIEW</span><strong>{pendingCount}</strong></div>
        <div className="is-paid"><span>PAID / COMPLETED</span><strong>{successfulCount}</strong></div>
        <div className="is-failed"><span>FAILED</span><strong>{failedCount}</strong></div>
        <div className="payment-collected"><span>RECORDED PAID TOTAL</span><strong>{formatCurrency(collectedAmount)}</strong></div>
      </section>

      <div className="payment-review-tools">
        <SearchBox value={search} onChange={onSearchChange} placeholder="Find a member or receipt…" label="Search payment records" />
        <label><span>STATUS</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">All statuses</option><option value="pending">Pending review</option><option value="successful">Paid / completed</option><option value="failed">Failed</option></select></label>
        <span>{filteredPayments.length} records shown</span>
      </div>

      <div className="payment-workbench">
        <section className="payment-review-list" aria-label="Payment records">
          <header><span>RECEIPT / MEMBER</span><span>STATUS</span></header>
          {filteredPayments.map((payment, index) => (
            <button
              key={payment.payment_id}
              type="button"
              aria-pressed={selected?.payment_id === payment.payment_id}
              className={`payment-review-row${selected?.payment_id === payment.payment_id ? " is-selected" : ""}`}
              onClick={() => setSelectedId(payment.payment_id)}
            >
              <span className="payment-row-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="payment-row-copy"><strong>{payment.member_name}</strong><small>{payment.receipt_no} · {formatDate(payment.payment_date)}</small></span>
              <StatusBadge status={payment.payment_status ?? "unknown"}>{payment.payment_status ?? "Unknown"}</StatusBadge>
            </button>
          ))}
          {!filteredPayments.length ? (
            <div className="payment-empty" role="status"><strong>No payments match these filters.</strong><span>Try another receipt, member name, or status.</span></div>
          ) : null}
        </section>

        {selected ? (
          <article className="payment-detail" aria-label={`${selected.receipt_no} payment details`} aria-live="polite" aria-atomic="true">
            <header><span>PAYMENT FILE / #{String(selected.payment_id).padStart(3, "0")}</span><StatusBadge status={selected.payment_status ?? "unknown"}>{selected.payment_status ?? "Unknown"}</StatusBadge></header>
            <p className="payment-detail-kicker">{selected.payment_mode} PAYMENT · {formatDate(selected.payment_date)}</p>
            <h2 key={selected.payment_id}>{selected.member_name}</h2>
            <div className="payment-receipt-number"><span>RECEIPT / UTR</span><strong>{selected.receipt_no}</strong></div>
            <div className="payment-detail-facts">
              <div><span>AMOUNT</span><strong>{formatCurrency(selected.amount)}</strong></div>
              <div><span>PAYMENT METHOD</span><strong>{selected.payment_mode}</strong></div>
              <div><span>RECORDED DATE</span><strong>{formatDate(selected.payment_date)}</strong></div>
              <div><span>STATUS</span><strong>{selected.payment_status ?? "Unknown"}</strong></div>
            </div>
            <div className="payment-detail-actions">
              <Link to={`/receipt/${encodeURIComponent(selected.receipt_no)}`}>Open receipt</Link>
              {normalizedStatus(selected) === "pending" ? (
                <div>
                  <button type="button" className="payment-approve" disabled={busyId === selected.payment_id} onClick={() => onStatus(selected.payment_id, "approve")}>{busyId === selected.payment_id ? "Updating…" : "Approve"}</button>
                  <button type="button" className="payment-reject" disabled={busyId === selected.payment_id} onClick={() => onStatus(selected.payment_id, "reject")}>Reject</button>
                </div>
              ) : null}
            </div>
            <p className="payment-detail-note">Status reflects the stored club record. This page does not initiate a payment.</p>
          </article>
        ) : (
          <article className="payment-detail payment-detail-empty" role="status"><h2>No payment selected</h2><p>Select a receipt to review its recorded details.</p></article>
        )}
      </div>
    </div>
  );
}
