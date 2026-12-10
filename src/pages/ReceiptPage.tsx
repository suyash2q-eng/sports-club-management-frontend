import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "@/features/auth/AuthContext";
import { LoadingState } from "@/components/ui/States";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Icon } from "@/components/ui/Icon";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { formatCurrency } from "@/lib/utils";
import { formatDate } from "@/lib/dates";
import { dataService, errorMessage } from "@/services";

export default function ReceiptPage() {
  const { receiptNo = "" } = useParams();
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ["receipt", receiptNo, user?.id],
    queryFn: () => dataService.getReceipt(receiptNo, user!),
    enabled: Boolean(receiptNo && user),
  });
  useDocumentTitle(
    query.data
      ? `Receipt ${query.data.payment.receipt_no}`
      : "Membership Receipt",
  );

  if (query.isLoading)
    return (
      <div className="min-h-screen bg-surface pt-20">
        <LoadingState label="Loading receipt…" />
      </div>
    );
  if (query.isError || !query.data)
    return (
      <main className="auth-page">
        <section className="auth-main m-auto text-center">
          <Icon name="receipt_long" className="text-4xl text-error" />
          <h1 className="auth-heading">Receipt unavailable</h1>
          <p className="auth-sub">{errorMessage(query.error)}</p>
          <Link className="btn btn-accent mt-3" to="/dashboard">
            Back to dashboard
          </Link>
        </section>
      </main>
    );

  const { payment, subscription } = query.data;
  const verified =
    payment.payment_status === "paid" || payment.payment_status === "completed";
  return (
    <div className="min-h-screen bg-surface text-on-surface font-body-lg text-body-lg antialiased selection:bg-primary selection:text-on-primary">
      <header className="sticky top-4 z-50 w-full print:hidden">
        <nav className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 md:px-8">
          <Link
            className="flex items-center gap-2.5 rounded-full bg-surface-container-lowest px-5 py-2.5 shadow-sm"
            to="/"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            <span className="font-headline-sm text-headline-sm font-bold tracking-tight">
              SPORTS CLUB
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              className="rounded-full bg-surface-container-lowest px-5 py-2.5 font-label-md text-label-md font-semibold shadow-sm hover:text-primary"
              to="/"
            >
              Home
            </Link>
            <Link
              className="rounded-full bg-inverse-surface px-5 py-2.5 font-label-md text-label-md font-semibold text-inverse-on-surface shadow-sm"
              to="/dashboard"
            >
              Dashboard
            </Link>
          </div>
        </nav>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-10 md:px-8">
        <section className="w-full overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-inverse-surface px-8 py-7 text-inverse-on-surface">
            <div className="space-y-1">
              <StatusBadge status={payment.payment_status}>
                {verified
                  ? "PAYMENT VERIFIED & PAID"
                  : payment.payment_status === "failed"
                    ? "PAYMENT REJECTED"
                    : "PENDING VERIFICATION"}
              </StatusBadge>
              <h1 className="pt-1 font-headline-md text-headline-md">
                Membership Receipt
              </h1>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-label-sm text-label-sm text-surface-variant">
                AMOUNT
              </p>
              <p className="font-figure-lg text-figure-lg text-inverse-primary">
                {formatCurrency(payment.amount)}
              </p>
            </div>
          </div>
          <div className="space-y-6 p-6 md:p-8">
            {payment.payment_status === "pending" ? (
              <div className="flex items-start gap-3 rounded-xl border border-outline-variant/50 bg-surface-container-low p-4">
                <Icon
                  name="verified_user"
                  className="mt-0.5 text-xl text-primary"
                />
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Your payment reference <strong>{payment.receipt_no}</strong>{" "}
                  has been submitted. Club staff will verify it against the UPI
                  account and activate your plan shortly.
                </p>
              </div>
            ) : null}
            <div className="grid gap-4 rounded-xl bg-surface-container-low p-5 sm:grid-cols-2">
              {[
                ["RECEIPT / UTR REF", payment.receipt_no],
                ["PAYMENT DATE", formatDate(payment.payment_date)],
                ["MEMBER NAME", payment.member_name],
                ["PAYMENT MODE", payment.payment_mode],
                ...(subscription
                  ? [
                      [
                        "MEMBERSHIP PLAN",
                        `${subscription.plan_name} (${subscription.status || "pending"})`,
                      ],
                      [
                        "VALIDITY",
                        `${formatDate(subscription.joining_date)} → ${formatDate(subscription.expiry_date)}`,
                      ],
                    ]
                  : []),
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">
                    {label}
                  </p>
                  <p
                    className={`mt-0.5 font-body-lg text-body-lg font-semibold ${label === "MEMBERSHIP PLAN" ? "text-primary" : ""}`}
                  >
                    {value}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-full bg-surface-container-high px-5 py-3 font-label-md text-label-md font-semibold transition-colors hover:bg-inverse-surface hover:text-inverse-on-surface"
              >
                <Icon name="print" className="text-base" />
                Print Receipt
              </button>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  className="rounded-full bg-surface-container px-5 py-3 font-label-md text-label-md font-semibold hover:bg-surface-container-high"
                  to="/"
                >
                  Back to Home
                </Link>
                <Link
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-label-md text-label-md font-semibold text-on-primary"
                  to="/dashboard"
                >
                  Go to Dashboard
                  <Icon name="arrow_forward" className="text-base" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
