import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MEMBERSHIP_PLANS } from "@/config/plans";
import { useAuth } from "@/features/auth/AuthContext";
import { useTheme } from "@/features/theme/ThemeContext";
import { useCoachesQuery, useTournamentsQuery } from "@/hooks/queries";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { formatDate } from "@/lib/dates";
import { useToast } from "@/components/ui/ToastProvider";
import { Icon as BootstrapIcon } from "@/components/ui/Icon";
import { errorMessage } from "@/services";
import type { Coach } from "@/types";

const sportCards = [
  {
    name: "Football",
    kicker: "01 · OUTDOOR TURF",
    image: "/images/sport-football.jpg",
    background: "bg-primary-fixed/40",
    copy: "FIFA-grade turf and matchday squads.",
  },
  {
    name: "Tennis",
    kicker: "02 · CLAY & HARD",
    image: "/images/sport-tennis.jpg",
    background: "bg-surface-container",
    copy: "Singles, doubles, and court coaching.",
  },
  {
    name: "Swimming",
    kicker: "03 · 50M OLYMPIC",
    image: "/images/sport-swimming.jpg",
    background: "bg-secondary-fixed/60",
    copy: "Lane coaching across all four strokes.",
  },
  {
    name: "Basketball",
    kicker: "04 · FIBA HARDWOOD",
    image: "/images/sport-basketball.jpg",
    background: "bg-tertiary-fixed/50",
    copy: "Full-court scrimmages and shooting labs.",
  },
];

const egoCoachImages: Record<number, string> = {
  1: "ego-jinpachi.png",
  6: "ego-archery.png",
  7: "ego-volleyball.png",
  5: "ego-athletics.png",
  8: "ego-cycling.png",
  9: "ego-table-tennis.png",
  10: "ego-squash.png",
};
const coachProfiles: Record<number, { bio: string; lab: string }> = {
  1: {
    bio: "Architect of the club's striker and high-performance training system — focused on razor-sharp decision-making, finishing under pressure, and relentless matchday execution.",
    lab: "Tactical & Striker Lab",
  },
  6: {
    bio: "A patient precision coach turning every breath, stance, and release into a repeatable shot under pressure.",
    lab: "Precision Range",
  },
  7: {
    bio: "Building smarter rotations, stronger serves, and the communication that wins the final point.",
    lab: "Net Play Studio",
  },
  5: {
    bio: "Combines sprint mechanics and endurance work to help every athlete find a faster, more efficient stride.",
    lab: "Track Performance Lab",
  },
  8: {
    bio: "A former track specialist focused on cadence, pacing, and confident riding in a fast-moving pack.",
    lab: "Endurance Circuit",
  },
  9: {
    bio: "Sharpens reaction time and tactical placement through focused drills and competitive match play.",
    lab: "Rally & Reflex Lab",
  },
  10: {
    bio: "Combines court movement, recovery, and attacking shot selection into a complete squash programme.",
    lab: "Court Movement Lab",
  },
};

const features = [
  [
    "01",
    "Pro coaching",
    "Train alongside former national athletes and certified performance specialists with personalized video and biometric feedback.",
  ],
  [
    "02",
    "World-class facilities",
    "From FIFA-certified turf and temperature-controlled pools to cryotherapy and recovery suites, every detail is built for longevity.",
  ],
  [
    "03",
    "Community",
    "Weekly social ladders, seasonal club leagues, and post-matchday gatherings turn training partners into lifelong teammates.",
  ],
];

function Icon({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  return <BootstrapIcon name={children} className={className} />;
}

function AuthCard() {
  const { user, login, signup } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"login" | "signup">(() =>
    window.location.hash === "#login" &&
    new URLSearchParams(window.location.search).get("tab") === "signup"
      ? "signup"
      : "login",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const onAuthTab = (event: Event) => {
      const tabValue = (event as CustomEvent<"login" | "signup">).detail;
      setTab(tabValue);
      setError("");
    };
    window.addEventListener("matchday-auth-tab", onAuthTab);
    return () => window.removeEventListener("matchday-auth-tab", onAuthTab);
  }, []);

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      await login({
        username: String(form.get("username")),
        password: String(form.get("password")),
      });
      navigate("/dashboard");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function submitSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    if (password !== String(form.get("confirm"))) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await signup({
        username: String(form.get("username")),
        email: String(form.get("email")),
        name: String(form.get("name")),
        password,
      });
      notify("Your member account is ready.", "success");
      navigate("/dashboard");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary-fixed/60 px-3 py-1 font-label-sm text-label-sm font-semibold text-on-primary-fixed-variant">
          <Icon>verified_user</Icon> ACTIVE SESSION
        </div>
        <h3 className="font-headline-md text-headline-md text-on-surface">
          Welcome back, {user.username}.
        </h3>
        <p className="font-body-md text-body-md text-on-surface-variant">
          You are signed in and ready to open the separated club management
          dashboard.
        </p>
        <Link
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-label-md text-label-md font-semibold text-on-primary"
          to="/dashboard"
        >
          Go to Dashboard <Icon>arrow_forward</Icon>
        </Link>
      </div>
    );
  }

  const fieldClasses =
    "w-full rounded-xl border border-outline-variant/60 bg-surface-container-low py-3 pl-11 pr-4 font-body-md text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 rounded-full bg-surface-container p-1"
          role="tablist"
          aria-label="Account access"
        >
          {(["login", "signup"] as const).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => {
                setTab(key);
                setError("");
              }}
              className={`rounded-full px-4 py-2 font-label-md text-label-md font-semibold transition-colors ${tab === key ? "bg-inverse-surface text-inverse-on-surface" : "text-on-surface-variant hover:text-on-surface"}`}
            >
              {key === "login" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>
        <Link
          className="font-label-sm text-label-sm text-primary hover:underline"
          to={`/${tab}`}
        >
          Full page view
        </Link>
      </div>
      {error ? (
        <p
          className="rounded-lg bg-error-container p-3 text-sm text-on-error-container"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      {tab === "login" ? (
        <form className="space-y-4" onSubmit={submitLogin}>
          <label className="block space-y-1.5">
            <span className="font-label-md text-label-md text-on-surface">
              USERNAME
            </span>
            <span className="relative block">
              <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-outline">
                person
              </Icon>
              <input
                className={fieldClasses}
                name="username"
                placeholder="Enter your username"
                autoComplete="username"
                required
              />
            </span>
          </label>
          <label className="block space-y-1.5">
            <span className="font-label-md text-label-md text-on-surface">
              PASSWORD
            </span>
            <span className="relative block">
              <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-outline">
                lock
              </Icon>
              <input
                className={`${fieldClasses} pr-12`}
                name="password"
                placeholder="Enter your password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((show) => !show)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-outline hover:text-on-surface"
              >
                <Icon>{showPassword ? "visibility_off" : "visibility"}</Icon>
              </button>
            </span>
          </label>
          <button
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 font-label-md text-label-md font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
            disabled={busy}
          >
            {busy ? "Signing in…" : "Sign in to Dashboard"}{" "}
            <Icon>arrow_forward</Icon>
          </button>
          <p className="text-xs text-on-surface-variant">
            Demo access: <strong>staff</strong> or <strong>member</strong> ·
            password <strong>matchday123</strong>
          </p>
        </form>
      ) : (
        <form className="space-y-4" onSubmit={submitSignup}>
          <div className="flex items-start gap-2 rounded-lg bg-surface-container-low px-4 py-2.5 font-body-md text-body-md text-on-surface-variant">
            <Icon className="text-primary">info</Icon>
            <span>
              New accounts are member accounts. Staff access is managed by club
              administrators.
            </span>
          </div>
          <label className="block space-y-1.5">
            <span className="font-label-md text-label-md text-on-surface">
              NAME
            </span>
            <input
              className={`${fieldClasses} pl-4`}
              name="name"
              placeholder="Your full name"
              autoComplete="name"
              required
            />
          </label>
          <label className="block space-y-1.5">
            <span className="font-label-md text-label-md text-on-surface">
              EMAIL
            </span>
            <input
              className={`${fieldClasses} pl-4`}
              name="email"
              type="email"
              placeholder="you@domain.com"
              autoComplete="email"
              required
            />
          </label>
          <label className="block space-y-1.5">
            <span className="font-label-md text-label-md text-on-surface">
              USERNAME
            </span>
            <input
              className={`${fieldClasses} pl-4`}
              name="username"
              placeholder="Choose a username"
              autoComplete="username"
              minLength={3}
              required
            />
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="font-label-md text-label-md text-on-surface">
                PASSWORD
              </span>
              <input
                className={`${fieldClasses} pl-4`}
                name="password"
                placeholder="8 characters minimum"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>
            <label className="block space-y-1.5">
              <span className="font-label-md text-label-md text-on-surface">
                CONFIRM
              </span>
              <input
                className={`${fieldClasses} pl-4`}
                name="confirm"
                placeholder="Repeat password"
                type="password"
                autoComplete="new-password"
                required
              />
            </label>
          </div>
          <button
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 font-label-md text-label-md font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
            disabled={busy}
          >
            {busy ? "Creating account…" : "Create member account"}{" "}
            <Icon>arrow_forward</Icon>
          </button>
        </form>
      )}
    </div>
  );
}

function CoachSpotlight({
  coach,
  onClose,
}: {
  coach: Coach | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!coach) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [coach, onClose]);
  if (!coach) return null;
  const profile = coachProfiles[coach.sport_id] || coachProfiles[1];
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="relative w-full max-w-4xl overflow-hidden rounded-xl bg-inverse-surface p-6 text-inverse-on-surface shadow-2xl md:p-10"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-coach-name"
      >
        <svg
          className="pointer-events-none absolute right-0 top-0 h-full w-2/3 opacity-15"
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
            cx="560"
            cy="260"
            r="180"
            stroke="#71dc92"
            strokeWidth="1.5"
          />
        </svg>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close coach profile"
          className="absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20"
        >
          <Icon>close</Icon>
        </button>
        <div className="relative z-10 grid items-center gap-8 md:grid-cols-12">
          <div className="flex justify-center md:col-span-4">
            <div className="flex aspect-square w-full max-w-[260px] items-center justify-center overflow-hidden rounded-xl bg-white p-4">
              <img
                src={`/images/${egoCoachImages[coach.sport_id] || "ego-jinpachi.png"}`}
                alt={coach.name}
                className="h-full w-full object-contain"
              />
            </div>
          </div>
          <div className="space-y-4 md:col-span-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 font-label-md text-label-md tracking-widest text-inverse-primary">
              <span className="h-2 w-2 rounded-full bg-inverse-primary" />
              HEAD COACH · {coach.sport_name.toUpperCase()}
            </span>
            <h2
              id="modal-coach-name"
              className="font-headline-lg text-headline-lg"
            >
              {coach.name}
            </h2>
            <p className="max-w-2xl font-body-lg text-body-lg text-surface-variant">
              {profile.bio}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <span className="rounded-full bg-white/10 px-4 py-2 font-label-md text-label-md text-inverse-primary">
                {coach.experience} yrs experience
              </span>
              <span className="rounded-full bg-white/10 px-4 py-2 font-label-md text-label-md">
                {profile.lab}
              </span>
              <a
                href="#memberships"
                onClick={onClose}
                className="rounded-full bg-primary px-5 py-2 font-label-md text-label-md font-semibold text-on-primary"
              >
                Train with Ego
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  useDocumentTitle("SPORTS CLUB — Matchday Editorial");
  const { mode, setMode } = useTheme();
  const { user, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const coachesQuery = useCoachesQuery();
  const tournamentsQuery = useTournamentsQuery();
  const coaches = (coachesQuery.data || []).filter(
    (coach) => egoCoachImages[coach.sport_id],
  );
  const tournaments = (tournamentsQuery.data || [])
    .filter(
      (tournament) =>
        tournament.end_date >= new Date().toISOString().slice(0, 10),
    )
    .slice(0, 3);
  const [activeCoach, setActiveCoach] = useState<Coach | null>(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [activeHash, setActiveHash] = useState(window.location.hash || "#home");
  const themeIcon =
    mode === "light"
      ? "light_mode"
      : mode === "dark"
        ? "dark_mode"
        : "brightness_auto";
  const themeNext =
    mode === "light" ? "Dark" : mode === "dark" ? "System" : "Light";

  useEffect(() => {
    const onHashChange = () => setActiveHash(window.location.hash || "#home");
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    notify("You’re on the list for the next Matchday Dispatch.", "success");
  }

  const modeLabel = (next: "login" | "signup") => {
    const params = new URLSearchParams(window.location.search);
    if (next === "signup") params.set("tab", "signup");
    else params.delete("tab");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}#login`,
    );
    window.dispatchEvent(
      new CustomEvent("matchday-auth-tab", { detail: next }),
    );
    setActiveHash("#login");
  };
  const openLogin = () => modeLabel("login");

  return (
    <div className="editorial-page min-h-screen bg-surface text-on-surface font-body-lg text-body-lg antialiased selection:bg-primary selection:text-on-primary">
      <header className="sticky top-4 z-50 w-full bg-transparent">
        <nav className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 md:px-8">
          <a
            className="flex items-center gap-2.5 rounded-full bg-surface-container-lowest px-5 py-2.5 shadow-sm transition active:scale-95 dark:bg-inverse-surface"
            href="#home"
            aria-label="Sports Club home"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-primary" />
            <span className="font-headline-sm text-headline-sm font-bold tracking-tight text-on-surface dark:text-inverse-on-surface">
              <span className="hidden sm:inline">SPORTS CLUB</span>
              <span className="sm:hidden">SC</span>
            </span>
          </a>
          <div className="hidden items-center gap-1 rounded-full bg-surface-container-lowest p-1.5 shadow-sm dark:bg-inverse-surface md:flex">
            {["Home", "Sports", "Memberships", "Coaches", "Tournaments"].map(
              (label) => {
                const hash = `#${label.toLowerCase()}`;
                return (
                  <a
                    key={label}
                    data-nav-link
                    className={`rounded-full px-4 py-2 font-label-md text-label-md transition-colors ${activeHash === hash ? "bg-surface-container-low font-semibold text-on-surface" : "text-on-surface-variant hover:text-primary"}`}
                    href={hash}
                    onClick={() => setActiveHash(hash)}
                  >
                    {label}
                  </a>
                );
              },
            )}
            {user ? (
              <Link
                className="rounded-full px-4 py-2 font-label-md text-label-md font-semibold text-primary hover:bg-primary-fixed/40"
                to="/dashboard"
              >
                Dashboard
              </Link>
            ) : null}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setMode(
                  mode === "light"
                    ? "dark"
                    : mode === "dark"
                      ? "system"
                      : "light",
                )
              }
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-container-lowest text-on-surface shadow-sm transition-colors hover:text-primary dark:bg-inverse-surface dark:text-inverse-on-surface"
              title={`Theme: ${mode}`}
              aria-label={`Theme: ${mode}. Switch to ${themeNext}.`}
            >
              <Icon className="text-xl">{themeIcon}</Icon>
            </button>
            {user ? (
              <>
                <Link
                  className="rounded-full bg-primary px-4 py-3 font-label-md text-label-md font-semibold text-on-primary shadow-sm"
                  to="/dashboard"
                >
                  Dashboard
                </Link>
                <button
                  className="rounded-full bg-surface-container-lowest px-4 py-3 font-label-md text-label-md font-semibold shadow-sm"
                  onClick={() => void logout().then(() => navigate("/"))}
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <a
                  className="hidden rounded-full bg-surface-container-lowest px-4 py-3 font-label-md text-label-md font-semibold shadow-sm sm:inline-flex"
                  href="#login"
                  onClick={() => modeLabel("login")}
                >
                  Sign in
                </a>
                <a
                  className="rounded-full bg-inverse-surface px-4 py-3 font-label-md text-label-md font-semibold text-inverse-on-surface shadow-sm dark:bg-primary dark:text-on-primary"
                  href="#login"
                  onClick={() => modeLabel("signup")}
                >
                  Join now
                </a>
              </>
            )}
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl space-y-24 px-4 pb-20 pt-6 md:px-8">
        <section
          id="home"
          className="scroll-mt-28 relative overflow-hidden rounded-xl bg-inverse-surface px-8 py-14 text-inverse-on-surface md:px-14 md:py-20"
        >
          <svg
            className="pointer-events-none absolute right-0 top-0 h-full w-2/3 opacity-20"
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
              cx="540"
              cy="240"
              r="180"
              stroke="#71dc92"
              strokeWidth="1.5"
            />
            <circle cx="540" cy="240" r="260" stroke="#71dc92" />
          </svg>
          <div className="relative z-10 grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-7">
              <span className="inline-flex items-center gap-2.5 rounded-full bg-white/10 px-4 py-1.5">
                <span className="h-2 w-2 rounded-full bg-tertiary-fixed-dim" />
                <span className="font-label-md text-label-md tracking-widest">
                  EST. 1998 · MUMBAI
                </span>
              </span>
              <h1 className="font-display-xl-mobile text-display-xl-mobile tracking-tight md:font-display-xl md:text-display-xl">
                EVERY REP IS EARNED.
              </h1>
              <p className="max-w-xl font-body-lg text-body-lg text-surface-variant">
                An editorial athletic sanctuary built for focused training,
                championship-grade courts, and a driven community of everyday
                competitors.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  className="rounded-full bg-primary px-7 py-3.5 font-label-md text-label-md font-semibold text-on-primary transition hover:bg-primary-container"
                  href="#memberships"
                >
                  Explore memberships
                </a>
                <a
                  className="rounded-full border border-white/20 px-7 py-3.5 font-label-md text-label-md font-semibold transition hover:bg-white/10"
                  href="#login"
                  onClick={openLogin}
                >
                  {user ? "Open club portal" : "Member sign in"}
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-4">
                <span className="rounded-full bg-white/10 px-4 py-2 font-label-md text-label-md text-inverse-primary">
                  12 sports
                </span>
                <span className="rounded-full bg-white/10 px-4 py-2 font-label-md text-label-md">
                  48 coaches
                </span>
                <span className="rounded-full bg-white/10 px-4 py-2 font-label-md text-label-md">
                  2,400+ members
                </span>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-surface-container-highest shadow-sm">
                <img
                  className="h-full w-full object-cover"
                  src="/images/hellish-training.jpeg"
                  alt="Editorial training artwork for a two-hour endurance session"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-lg bg-inverse-surface/90 p-4">
                  <div>
                    <p className="font-label-sm text-label-sm text-inverse-primary">
                      MATCHDAY READY
                    </p>
                    <p className="font-body-md text-body-md font-medium">
                      Olympic Track &amp; Turf
                    </p>
                  </div>
                  <Icon className="text-inverse-primary">arrow_outward</Icon>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label="Club highlights"
          className="overflow-hidden rounded-full bg-surface-container-low py-4"
        >
          <div className="animate-marquee flex w-max items-center gap-8 font-label-md text-label-md tracking-widest">
            <span>FLOODLIT TURF PITCHES</span>
            <span className="h-2 w-2 rounded-full bg-tertiary" />
            <span>OLYMPIC 50M POOL</span>
            <span className="h-2 w-2 rounded-full bg-tertiary" />
            <span>CLAY &amp; HARD TENNIS COURTS</span>
            <span className="h-2 w-2 rounded-full bg-tertiary" />
            <span>FIBA INDOOR ARENA</span>
            <span className="h-2 w-2 rounded-full bg-tertiary" />
            <span>SPORTS RECOVERY LOUNGE</span>
            <span className="h-2 w-2 rounded-full bg-tertiary" />
            <span>FLOODLIT TURF PITCHES</span>
            <span className="h-2 w-2 rounded-full bg-tertiary" />
            <span>OLYMPIC 50M POOL</span>
            <span className="h-2 w-2 rounded-full bg-tertiary" />
            <span>CLAY &amp; HARD TENNIS COURTS</span>
            <span className="h-2 w-2 rounded-full bg-tertiary" />
            <span>FIBA INDOOR ARENA</span>
            <span className="h-2 w-2 rounded-full bg-tertiary" />
            <span>SPORTS RECOVERY LOUNGE</span>
          </div>
        </section>

        <section id="sports" className="scroll-mt-28 space-y-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-2 font-label-md text-label-md tracking-widest text-primary">
                DISCIPLINES
              </p>
              <h2 className="font-headline-lg text-headline-lg">
                CHOOSE YOUR ARENA
              </h2>
            </div>
            <p className="max-w-md font-body-md text-body-md text-on-surface-variant">
              Four flagship arenas engineered to international competition
              standards, open daily from 5:30 AM to 11:00 PM.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {sportCards.map((sport) => (
              <a
                key={sport.name}
                href="#memberships"
                className={`group flex flex-col justify-between gap-5 rounded-xl p-5 transition-colors hover:bg-primary-fixed/60 ${sport.background}`}
              >
                <div className="aspect-[4/3] overflow-hidden rounded-lg bg-surface-container-lowest">
                  <img
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    src={sport.image}
                    alt={`${sport.name} arena`}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-label-sm text-label-sm text-on-surface-variant">
                      {sport.kicker}
                    </p>
                    <h3 className="font-headline-sm text-headline-sm">
                      {sport.name}
                    </h3>
                    <p className="text-sm text-on-surface-variant">
                      {sport.copy}
                    </p>
                  </div>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-surface-container-lowest transition-colors group-hover:bg-primary group-hover:text-on-primary">
                    <Icon>arrow_forward</Icon>
                  </span>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section id="coaches" className="scroll-mt-28 space-y-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-2 font-label-md text-label-md tracking-widest text-primary">
                TECHNICAL BENCH
              </p>
              <h2 className="font-headline-lg text-headline-lg">
                MEET THE COACHES
              </h2>
            </div>
            <p className="max-w-md font-body-md text-body-md text-on-surface-variant">
              Led by Head Tactician Ego Jinpachi alongside specialist coaches
              across every discipline.
            </p>
          </div>
          <div className="relative overflow-hidden rounded-xl bg-inverse-surface p-6 text-inverse-on-surface shadow-sm md:p-10">
            <svg
              className="pointer-events-none absolute right-0 top-0 h-full w-2/3 opacity-15"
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
                cx="560"
                cy="260"
                r="180"
                stroke="#71dc92"
                strokeWidth="1.5"
              />
            </svg>
            <div className="relative z-10 grid items-center gap-8 md:grid-cols-12">
              <div className="flex justify-center md:col-span-4">
                <div className="flex aspect-square w-full max-w-[260px] items-center justify-center overflow-hidden rounded-xl bg-white p-4">
                  <img
                    src="/images/ego-jinpachi.png"
                    alt="Ego Jinpachi, head coach"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
              <div className="space-y-4 md:col-span-8">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 font-label-md text-label-md tracking-widest text-inverse-primary">
                  <span className="h-2 w-2 rounded-full bg-inverse-primary" />
                  HEAD COACH · FOOTBALL
                </span>
                <h3 className="font-headline-lg text-headline-lg">
                  Ego Jinpachi
                </h3>
                <p className="max-w-2xl font-body-lg text-body-lg text-surface-variant">
                  {coachProfiles[1].bio}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <span className="rounded-full bg-white/10 px-4 py-2 font-label-md text-label-md text-inverse-primary">
                    22 yrs experience
                  </span>
                  <span className="rounded-full bg-white/10 px-4 py-2 font-label-md text-label-md">
                    Tactical &amp; Striker Lab
                  </span>
                  <a
                    href="#memberships"
                    className="rounded-full bg-primary px-5 py-2 font-label-md text-label-md font-semibold text-on-primary"
                  >
                    Train with Ego
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <p className="font-label-sm text-label-sm tracking-widest text-on-surface-variant">
              SELECT A COACH TO VIEW PROFILE
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {coaches.map((coach) => (
                <button
                  type="button"
                  key={coach.coach_id}
                  onClick={() => setActiveCoach(coach)}
                  className="group flex cursor-pointer items-center gap-3.5 rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-4 text-left shadow-sm transition hover:border-primary hover:bg-primary-fixed/30 active:scale-[.98]"
                >
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-outline-variant/30 bg-surface-container-low p-1.5">
                    <img
                      src={`/images/${egoCoachImages[coach.sport_id]}`}
                      alt=""
                      className="h-full w-full object-contain"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-body-lg text-body-lg font-semibold group-hover:text-primary">
                      {coach.name}
                    </span>
                    <span className="block font-body-md text-body-md text-on-surface-variant">
                      {coach.sport_name} · {coach.experience} yrs
                    </span>
                  </span>
                  <Icon className="shrink-0 text-outline group-hover:text-primary">
                    open_in_new
                  </Icon>
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {features.map(([number, title, copy]) => (
              <article
                key={number}
                className="flex flex-col justify-between gap-6 rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-8 shadow-sm"
              >
                <span className="font-figure-lg text-figure-lg text-tertiary">
                  [{number}]
                </span>
                <div className="space-y-2">
                  <h3 className="font-headline-sm text-headline-sm">{title}</h3>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    {copy}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="memberships" className="scroll-mt-28 space-y-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-2 font-label-md text-label-md tracking-widest text-primary">
                ACCESS TIERS
              </p>
              <h2 className="font-headline-lg text-headline-lg">MEMBERSHIPS</h2>
            </div>
            <p className="max-w-md font-body-md text-body-md text-on-surface-variant">
              Flexible monthly plans with zero lock-in contracts. Upgrade,
              pause, or add coaching credits anytime.
            </p>
          </div>
          <div className="grid items-stretch gap-6 lg:grid-cols-3">
            {[
              MEMBERSHIP_PLANS[0],
              MEMBERSHIP_PLANS[2],
              MEMBERSHIP_PLANS[1],
            ].map((plan) => (
              <article
                key={plan.slug}
                className={`flex flex-col justify-between gap-8 rounded-xl p-8 ${plan.slug === "gold" ? "bg-primary text-on-primary shadow-sm" : "border border-outline-variant/40 bg-surface-container-lowest shadow-sm"}`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-headline-sm text-headline-sm ${plan.slug === "gold" ? "text-on-primary" : ""}`}
                    >
                      {plan.name}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 font-label-sm text-label-sm ${plan.slug === "gold" ? "bg-primary-fixed font-semibold text-on-primary-fixed" : plan.slug === "silver" ? "bg-secondary-fixed text-on-secondary-container" : "bg-surface-container text-on-surface-variant"}`}
                    >
                      {plan.badge}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span
                      className={`font-figure-lg text-figure-lg ${plan.slug === "gold" ? "text-on-primary" : ""}`}
                    >
                      ₹{plan.displayPrice}
                    </span>
                    <span
                      className={`font-body-md text-body-md ${plan.slug === "gold" ? "text-on-primary-container" : "text-on-surface-variant"}`}
                    >
                      / month
                    </span>
                  </div>
                  <p
                    className={`font-body-md text-body-md ${plan.slug === "gold" ? "text-on-primary-container" : "text-on-surface-variant"}`}
                  >
                    {plan.summary}
                  </p>
                  <ul
                    className={`space-y-3 border-t pt-4 font-body-md text-body-md ${plan.slug === "gold" ? "border-on-primary/20" : "border-outline-variant/30"}`}
                  >
                    {plan.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-2.5">
                        <Icon
                          className={
                            plan.slug === "gold"
                              ? "text-primary-fixed"
                              : "text-primary"
                          }
                        >
                          check_circle
                        </Icon>
                        {perk}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  className={`w-full rounded-full py-3.5 text-center font-label-md text-label-md font-semibold transition-colors ${plan.slug === "gold" ? "bg-surface-container-lowest text-on-surface hover:bg-primary-fixed" : "bg-surface-container-high text-on-surface hover:bg-inverse-surface hover:text-inverse-on-surface"}`}
                  to={`/checkout/${plan.slug}`}
                >
                  Select {plan.name}
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section id="tournaments" className="scroll-mt-28 space-y-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-2 font-label-md text-label-md tracking-widest text-primary">
                SEASON CALENDAR
              </p>
              <h2 className="font-headline-lg text-headline-lg">
                UPCOMING TOURNAMENTS
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setScheduleOpen((open) => !open)}
              className="inline-flex items-center gap-2 font-label-md text-label-md hover:text-primary"
            >
              {scheduleOpen ? "Hide full schedule" : "View full schedule"}{" "}
              <Icon>{scheduleOpen ? "arrow_upward" : "arrow_forward"}</Icon>
            </button>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {tournaments.map((tournament, index) => (
              <article
                key={tournament.tournament_id}
                className="flex flex-col justify-between gap-6 rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-6 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-label-md text-label-md text-on-surface-variant">
                    {formatDate(tournament.start_date).toUpperCase()}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 font-label-sm text-label-sm ${["bg-primary-fixed/60 text-on-primary-fixed-variant", "bg-secondary-fixed text-on-secondary-container", "bg-tertiary-fixed text-on-tertiary-fixed-variant"][index % 3]}`}
                  >
                    {tournament.sport_name}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-headline-sm text-headline-sm">
                    {tournament.tournament_name}
                  </h3>
                  <p className="flex items-center gap-1.5 font-body-md text-body-md text-on-surface-variant">
                    <Icon className="text-primary">location_on</Icon>
                    {tournament.venue}
                  </p>
                </div>
                <a
                  href={user ? "/dashboard" : "#login"}
                  onClick={!user ? openLogin : undefined}
                  className="inline-flex items-center gap-1.5 font-label-md text-label-md font-semibold text-primary hover:underline"
                >
                  Register squad <Icon>arrow_outward</Icon>
                </a>
              </article>
            ))}
          </div>
          {scheduleOpen ? (
            <div className="space-y-4 rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-outline-variant/30 pb-3">
                <h3 className="font-headline-sm text-headline-sm">
                  Club Season Fixtures
                </h3>
                <span className="font-label-sm text-label-sm text-primary">
                  {tournaments.length} SCHEDULED
                </span>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {tournaments.map((tournament) => (
                  <div
                    key={tournament.tournament_id}
                    className="space-y-1.5 rounded-lg bg-surface-container-low p-4"
                  >
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      {formatDate(tournament.start_date).toUpperCase()}
                    </span>
                    <p className="font-body-lg text-body-lg font-semibold">
                      {tournament.tournament_name}
                    </p>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      {tournament.sport_name} · {tournament.venue}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </section>

        <section id="login" className="scroll-mt-28 space-y-8">
          <div className="relative overflow-hidden rounded-xl bg-inverse-surface p-6 text-inverse-on-surface md:p-12">
            <svg
              className="pointer-events-none absolute left-0 top-0 h-full w-2/3 opacity-15"
              fill="none"
              viewBox="0 0 800 600"
              aria-hidden="true"
            >
              <path
                d="M80 540C220 400 300 260 470 210C630 160 710 70 810 30"
                stroke="#71dc92"
                strokeDasharray="6 6"
                strokeWidth="2"
              />
              <circle
                cx="220"
                cy="300"
                r="170"
                stroke="#71dc92"
                strokeWidth="1.5"
              />
            </svg>
            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-6">
                <span className="inline-flex items-center gap-2.5 rounded-full bg-white/10 px-4 py-1.5">
                  <span className="h-2 w-2 rounded-full bg-inverse-primary" />
                  <span className="font-label-md text-label-md tracking-widest">
                    CLUBHOUSE ACCESS
                  </span>
                </span>
                <h2 className="font-headline-lg text-headline-lg">
                  SIGN IN TO YOUR CLUB DASHBOARD.
                </h2>
                <p className="max-w-lg font-body-lg text-body-lg text-surface-variant">
                  Access your separate operations dashboard for training
                  sessions, attendance logs, payments, and tournament entries.
                </p>
                <div className="grid gap-3 pt-2 sm:grid-cols-2">
                  <div className="space-y-1 rounded-lg bg-white/10 p-4">
                    <p className="font-label-sm text-label-sm text-inverse-primary">
                      MEMBERS
                    </p>
                    <p className="font-body-md text-body-md">
                      Sessions, schedule &amp; tournament status
                    </p>
                  </div>
                  <div className="space-y-1 rounded-lg bg-white/10 p-4">
                    <p className="font-label-sm text-label-sm text-inverse-primary">
                      STAFF &amp; COACHES
                    </p>
                    <p className="font-body-md text-body-md">
                      Full club operations at /dashboard/
                    </p>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="space-y-6 rounded-xl bg-surface-container-lowest p-6 text-on-surface shadow-sm md:p-8">
                  <AuthCard />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-7xl px-4 pb-8 md:px-8">
        <div className="w-full space-y-12 rounded-xl bg-inverse-surface px-6 py-12 text-inverse-on-surface dark:bg-surface-container-highest md:px-12">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <p className="font-label-md text-label-md tracking-widest text-inverse-primary dark:text-primary">
                MATCHDAY DISPATCH
              </p>
              <h3 className="font-headline-md text-headline-md">
                Weekly training notes &amp; tournament drops.
              </h3>
              <form
                className="flex max-w-md items-center gap-2 pt-2"
                onSubmit={(event) => void subscribe(event)}
              >
                <input
                  className="w-full rounded-full border border-white/20 bg-white/10 px-5 py-3 font-body-md text-body-md text-inverse-on-surface placeholder:text-surface-variant focus:outline-none focus:ring-2 focus:ring-inverse-primary"
                  type="email"
                  placeholder="you@domain.com"
                  aria-label="Email for club newsletter"
                  required
                />
                <button className="shrink-0 rounded-full bg-primary px-6 py-3 font-label-md text-label-md font-semibold text-on-primary">
                  Subscribe
                </button>
              </form>
            </div>
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
              {[
                ["Club", ["Home", "Sports", "Memberships"]],
                ["Community", ["Coaches", "Tournaments", "Dashboard"]],
                ["Access", ["Sign in", "Create account", "Admin login"]],
              ].map(([group, items]) => (
                <div key={group as string} className="space-y-3">
                  <p className="font-label-md text-label-md font-semibold">
                    {group}
                  </p>
                  <ul className="space-y-2 font-body-md text-body-md">
                    {(items as string[]).map((item) => (
                      <li key={item}>
                        {item === "Dashboard" ? (
                          <Link
                            className="text-surface-variant hover:text-inverse-primary"
                            to="/dashboard"
                          >
                            Dashboard
                          </Link>
                        ) : item === "Sign in" ? (
                          <Link
                            className="text-surface-variant hover:text-inverse-primary"
                            to="/login"
                          >
                            Sign in
                          </Link>
                        ) : item === "Create account" ? (
                          <Link
                            className="text-surface-variant hover:text-inverse-primary"
                            to="/signup"
                          >
                            Create account
                          </Link>
                        ) : item === "Admin login" ? (
                          <a
                            className="text-surface-variant hover:text-inverse-primary"
                            href={import.meta.env.VITE_ADMIN_URL || "/admin/"}
                          >
                            Admin login
                          </a>
                        ) : (
                          <a
                            className="text-surface-variant hover:text-inverse-primary"
                            href={`#${item.toLowerCase()}`}
                          >
                            {item}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-white/10 pt-6">
            <p className="select-none font-display-xl-mobile text-display-xl-mobile font-bold tracking-tight md:font-display-xl md:text-display-xl">
              SPORTS CLUB
            </p>
          </div>
          <div className="flex flex-col items-start justify-between gap-4 font-body-md text-body-md text-surface-variant sm:flex-row sm:items-center">
            <p>© 2025 SPORTS CLUB. All rights reserved.</p>
            <div className="flex items-center gap-4">
              {["photo_camera", "play_circle", "share"].map((icon, index) => (
                <a
                  key={icon}
                  aria-label={["Instagram", "YouTube", "Share"][index]}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-inverse-on-surface hover:text-inverse-primary"
                  href="#home"
                >
                  <Icon className="text-lg">{icon}</Icon>
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
      <CoachSpotlight
        coach={activeCoach}
        onClose={() => setActiveCoach(null)}
      />
    </div>
  );
}
