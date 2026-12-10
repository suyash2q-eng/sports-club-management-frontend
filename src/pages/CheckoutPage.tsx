import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getPlan, getUpiUri, UPI_ID, UPI_PAYEE_NAME } from "@/config/plans";
import { useAuth } from "@/features/auth/AuthContext";
import { Icon } from "@/components/ui/Icon";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { dataService, errorMessage } from "@/services";
import type { PaymentMode } from "@/types";

export default function CheckoutPage() {
  const { planSlug = "" } = useParams();
  const plan = getPlan(planSlug);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("UPI");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  useDocumentTitle(plan ? `${plan.name} Checkout` : "Checkout");

  if (!plan)
    return (
      <main className="auth-page">
        <section className="auth-main m-auto text-center">
          <h1 className="auth-heading">Plan not found</h1>
          <p className="auth-sub">
            Choose a current membership plan to continue.
          </p>
          <Link className="btn btn-accent mt-3" to="/">
            Browse plans
          </Link>
        </section>
      </main>
    );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !plan) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const result = await dataService.checkout(
        plan.slug,
        {
          name: String(form.get("name") || ""),
          phone: String(form.get("phone") || ""),
          age: Number(form.get("age")),
          gender: String(form.get("gender") || "Male") as
            "Male" | "Female" | "Other",
          address: String(form.get("address") || ""),
          paymentMode,
          utr: String(form.get("utr") || ""),
        },
        user,
      );
      navigate(`/receipt/${encodeURIComponent(result.receiptNo)}`);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function copyUpi() {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Clipboard access is unavailable. Copy the UPI ID shown above.");
    }
  }

  const fieldClass =
    "w-full rounded-xl border border-outline-variant/70 bg-surface-container-low px-4 py-3 font-body-md text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
  return (
    <div className="min-h-screen bg-surface text-on-surface font-body-lg text-body-lg antialiased selection:bg-primary selection:text-on-primary">
      <header className="sticky top-4 z-50 w-full bg-transparent">
        <nav className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 md:px-8">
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
              className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest px-5 py-2.5 font-label-md text-label-md font-semibold shadow-sm hover:text-primary"
              to="/#memberships"
            >
              <Icon name="arrow_back" className="text-base" />
              Plans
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
      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-label-md text-label-md tracking-widest text-primary">
              MEMBERSHIP CHECKOUT
            </p>
            <h1 className="font-headline-lg text-headline-lg">
              SCAN &amp; ACTIVATE
            </h1>
          </div>
          <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-outline-variant/40 bg-surface-container-lowest p-1.5 shadow-sm">
            {["bronze", "silver", "gold"].map((slug) => {
              const item = getPlan(slug)!;
              return (
                <Link
                  key={slug}
                  className={`rounded-full px-4 py-2 font-label-md text-label-md font-semibold transition-colors ${item.slug === plan.slug ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-on-surface"}`}
                  to={`/checkout/${item.slug}`}
                >
                  {item.name} · ₹{item.displayPrice}
                </Link>
              );
            })}
          </div>
        </div>
        <section className="relative overflow-hidden rounded-xl bg-inverse-surface p-6 text-inverse-on-surface shadow-sm md:p-10">
          <svg
            className="pointer-events-none absolute left-0 top-0 h-full w-2/3 opacity-15"
            fill="none"
            viewBox="0 0 800 600"
            aria-hidden="true"
          >
            <path
              d="M120 520C240 420 320 260 480 220C640 180 720 80 820 40"
              stroke="#71dc92"
              strokeDasharray="6 6"
              strokeWidth="2"
            />
            <circle
              cx="240"
              cy="280"
              r="180"
              stroke="#71dc92"
              strokeWidth="1.5"
            />
          </svg>
          <div className="relative z-10 grid items-start gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5">
                <span className="h-2 w-2 rounded-full bg-inverse-primary" />
                <span className="font-label-md text-label-md tracking-widest">
                  {plan.badge.toUpperCase()}
                </span>
              </span>
              <div>
                <h2 className="font-headline-lg text-headline-lg">
                  {plan.name}
                </h2>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="font-display-xl-mobile text-display-xl-mobile text-inverse-primary">
                    ₹{plan.displayPrice}
                  </span>
                  <span className="font-body-md text-body-md text-surface-variant">
                    / {plan.duration} days
                  </span>
                </div>
                <p className="mt-3 font-body-md text-body-md text-surface-variant">
                  {plan.summary}
                </p>
              </div>
              <ul className="space-y-3 border-t border-white/20 pt-4 font-body-md text-body-md">
                {plan.perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-2.5">
                    <Icon
                      name="check_circle"
                      className="text-lg text-inverse-primary"
                    />
                    {perk}
                  </li>
                ))}
              </ul>
              <div className="space-y-1 rounded-lg bg-white/10 p-4">
                <p className="font-label-sm text-label-sm text-inverse-primary">
                  PAYING TO
                </p>
                <p className="font-body-md text-body-md font-medium">
                  {UPI_PAYEE_NAME} · {UPI_ID}
                </p>
              </div>
            </div>
            <div className="lg:col-span-7">
              <form
                className="space-y-6 rounded-xl bg-surface-container-lowest p-6 text-on-surface shadow-sm md:p-8"
                onSubmit={(event) => void submit(event)}
              >
                <div>
                  <h3 className="font-headline-sm text-headline-sm">
                    Member &amp; UPI Verification
                  </h3>
                  <p className="mt-1 font-body-md text-body-md text-on-surface-variant">
                    Scan the QR below, pay ₹{plan.displayPrice}, and submit your
                    UTR number for verification.
                  </p>
                </div>
                {error ? (
                  <div
                    role="alert"
                    className="rounded-lg bg-error-container p-4 text-body-md text-on-error-container"
                  >
                    {error}
                  </div>
                ) : null}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="space-y-1.5 sm:col-span-2">
                    <span className="block font-label-md text-label-md">
                      FULL NAME
                    </span>
                    <input
                      className={fieldClass}
                      name="name"
                      maxLength={50}
                      defaultValue={user?.name || ""}
                      autoComplete="name"
                      required
                      placeholder="Your full name"
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="block font-label-md text-label-md">
                      PHONE NUMBER
                    </span>
                    <input
                      className={fieldClass}
                      name="phone"
                      type="tel"
                      maxLength={15}
                      required
                      placeholder="9876543210"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="space-y-1.5">
                      <span className="block font-label-md text-label-md">
                        AGE
                      </span>
                      <input
                        className={fieldClass}
                        name="age"
                        type="number"
                        min={5}
                        max={110}
                        defaultValue={27}
                        required
                      />
                    </label>
                    <label className="space-y-1.5">
                      <span className="block font-label-md text-label-md">
                        GENDER
                      </span>
                      <select className={fieldClass} name="gender">
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                      </select>
                    </label>
                  </div>
                  <label className="space-y-1.5 sm:col-span-2">
                    <span className="block font-label-md text-label-md">
                      ADDRESS
                    </span>
                    <input
                      className={fieldClass}
                      name="address"
                      maxLength={100}
                      required
                      placeholder="City, locality"
                    />
                  </label>
                </div>
                <div className="space-y-2.5 border-t border-outline-variant/30 pt-4">
                  <p className="font-label-md text-label-md">PAYMENT METHOD</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(["UPI", "Cash"] as PaymentMode[]).map((mode) => (
                      <label key={mode} className="cursor-pointer">
                        <input
                          className="peer sr-only"
                          type="radio"
                          name="payment_mode"
                          value={mode}
                          checked={paymentMode === mode}
                          onChange={() => setPaymentMode(mode)}
                        />
                        <span className="block rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-3 text-center font-label-md text-label-md font-semibold text-on-surface-variant transition-all peer-checked:border-primary peer-checked:bg-primary-fixed/50 peer-checked:text-on-primary-fixed">
                          {mode === "UPI" ? "UPI QR (Instant)" : "Cash at Desk"}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                {paymentMode === "UPI" ? (
                  <div className="space-y-4 rounded-xl border border-outline-variant/50 bg-surface-container-low p-5">
                    <div className="grid items-center gap-5 sm:grid-cols-12">
                      <div className="flex justify-center sm:col-span-5">
                        <div className="max-w-[200px] rounded-xl border border-outline-variant/50 bg-white p-2 shadow-sm">
                          <img
                            className="h-auto w-full rounded-lg"
                            src="/images/upi-qr.jpg"
                            alt={`UPI QR for ${UPI_PAYEE_NAME} (${UPI_ID})`}
                          />
                        </div>
                      </div>
                      <div className="space-y-3 sm:col-span-7">
                        <div>
                          <p className="font-label-sm text-label-sm text-primary">
                            SCAN WITH GPAY · PHONEPE · PAYTM
                          </p>
                          <p className="mt-0.5 font-headline-sm text-headline-sm">
                            Pay ₹{plan.displayPrice}
                          </p>
                          <p className="mt-1 font-body-md text-body-md text-on-surface-variant">
                            UPI ID:{" "}
                            <strong className="text-on-surface">
                              {UPI_ID}
                            </strong>
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => void copyUpi()}
                            className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/70 bg-surface-container-lowest px-4 py-2 font-label-sm text-label-sm font-semibold"
                          >
                            <Icon name="content_copy" className="text-base" />
                            {copied ? "Copied!" : "Copy UPI ID"}
                          </button>
                          <a
                            href={getUpiUri(plan)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-inverse-surface px-4 py-2 font-label-sm text-label-sm font-semibold text-inverse-on-surface"
                          >
                            <Icon name="open_in_new" className="text-base" />
                            Open UPI App
                          </a>
                        </div>
                        <label className="block space-y-1.5 pt-1">
                          <span className="font-label-sm text-label-sm">
                            UTR / TRANSACTION REFERENCE ID *
                          </span>
                          <input
                            className={`${fieldClass} bg-surface-container-lowest`}
                            name="utr"
                            maxLength={24}
                            minLength={8}
                            pattern="[A-Za-z0-9]{8,24}"
                            required
                            placeholder="e.g. 432112345678"
                            autoCapitalize="characters"
                          />
                          <span className="block text-xs text-on-surface-variant">
                            After paying ₹{plan.displayPrice}, enter the 8–24
                            character UTR from your UPI app.
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-2 rounded-xl border border-outline-variant/50 bg-surface-container-low p-4 font-body-md text-body-md text-on-surface-variant">
                    <Icon name="payments" className="text-lg text-primary" />
                    <span>
                      Submit your request and pay{" "}
                      <strong>₹{plan.displayPrice}</strong> at the club
                      reception desk. Staff will activate your plan once
                      collected.
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between rounded-xl bg-surface-container px-4 py-3">
                  <span className="font-body-md text-body-md text-on-surface-variant">
                    Total payable to {UPI_PAYEE_NAME}
                  </span>
                  <span className="font-headline-sm text-headline-sm">
                    ₹{plan.displayPrice}
                  </span>
                </div>
                <button
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 font-label-md text-label-md font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
                  type="submit"
                  disabled={busy}
                >
                  {busy
                    ? "Submitting…"
                    : `Submit ₹${plan.displayPrice} Payment for Verification`}
                  <Icon name="arrow_forward" className="text-base" />
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>
      <footer className="mx-auto w-full max-w-6xl px-4 pb-6 text-center font-body-md text-body-md text-on-surface-variant md:px-8">
        © 2025 SPORTS CLUB · UPI Payments to {UPI_ID}
      </footer>
    </div>
  );
}
