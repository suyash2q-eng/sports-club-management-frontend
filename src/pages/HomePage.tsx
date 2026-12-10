import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MEMBERSHIP_PLANS } from "@/config/plans";
import { useAuth } from "@/features/auth/AuthContext";
import { useTheme } from "@/features/theme/ThemeContext";
import { useCoachesQuery, useSportsQuery, useTournamentsQuery } from "@/hooks/queries";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { formatDate } from "@/lib/dates";
import { useToast } from "@/components/ui/ToastProvider";
import { Icon as BootstrapIcon } from "@/components/ui/Icon";
import { errorMessage } from "@/services";
import type { Coach } from "@/types";
import { getChapterProgress, getVideoTime } from "./homeScroll";

const sportCards = [
  {
    name: "Football",
    detail: "Turf pitches",
    image: "/images/sport-football.jpg",
    copy: "Find your side of the game, from training to matchday.",
  },
  {
    name: "Tennis",
    detail: "Clay and hard courts",
    image: "/images/sport-tennis.jpg",
    copy: "Build your game with court time and coaching.",
  },
  {
    name: "Swimming",
    detail: "50-metre pool",
    image: "/images/sport-swimming.jpg",
    copy: "Make room for lane sessions and all four strokes.",
  },
  {
    name: "Basketball",
    detail: "Indoor court",
    image: "/images/sport-basketball.jpg",
    copy: "Get a run in, work on your shot, bring your team.",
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
    bio: "Leads the football programme, from decision-making drills to finishing under pressure.",
    lab: "Tactical & Striker Lab",
  },
  6: {
    bio: "Builds repeatable aim through breath, stance, and release.",
    lab: "Precision Range",
  },
  7: {
    bio: "Works on serve placement, court rotation, and communication.",
    lab: "Net Play Studio",
  },
  5: {
    bio: "Focuses on sprint mechanics, pacing, and efficient movement.",
    lab: "Track Performance Lab",
  },
  8: {
    bio: "Teaches cadence, pacing, and confident group riding.",
    lab: "Endurance Circuit",
  },
  9: {
    bio: "Sharpens reaction and placement through focused rally practice.",
    lab: "Rally & Reflex Lab",
  },
  10: {
    bio: "Combines court movement, recovery, and attacking shot selection.",
    lab: "Court Movement Lab",
  },
};

const features = [
  [
    "Coaching",
    "Work with specialists across the club, from your first session to matchday.",
  ],
  [
    "Room to play",
    "Move between turf, courts, the pool, and spaces to recover.",
  ],
  [
    "Club life",
    "Join seasonal leagues and tournaments alongside your regular training.",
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

function CountUpMetric({ value, label, reducedMotion, enabled = true }: { value: number; label: string; reducedMotion: boolean; enabled?: boolean }) {
  const [display, setDisplay] = useState(0);
  const metricRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);
  useEffect(() => {
    const node = metricRef.current;
    if (!node || startedRef.current) return;
    if (reducedMotion || !enabled || !("IntersectionObserver" in window)) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || startedRef.current) return;
      startedRef.current = true;
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / 1000, 1);
        setDisplay(Math.round(value * (1 - (1 - progress) ** 3)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      observer.disconnect();
    }, { threshold: 0.35 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [enabled, reducedMotion, value]);
  const shown = reducedMotion || !("IntersectionObserver" in window) ? value : display;
  return <div ref={metricRef}><strong>{shown.toLocaleString("en-IN")}{label === "members" || label === "years in Mumbai" ? "+" : ""}</strong><span>{label}</span></div>;
}

export default function HomePage() {
  useDocumentTitle("SPORTS CLUB — Matchday Editorial");
  const { mode, setMode } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const coachesQuery = useCoachesQuery();
  const sportsQuery = useSportsQuery();
  const tournamentsQuery = useTournamentsQuery();
  const clubSports = sportsQuery.data || [];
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
  const [homeMenuOpen, setHomeMenuOpen] = useState(false);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [cinemaMotionEnabled, setCinemaMotionEnabled] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [cinemaStage, setCinemaStage] = useState<"opening" | "numbers" | "club">("opening");
  const cinemaChapter = useRef<HTMLElement>(null);
  const heroVideo = useRef<HTMLVideoElement>(null);
  const [activeHash, setActiveHash] = useState(window.location.hash || "#home");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const themeIcon =
    mode === "light"
      ? "light_mode"
      : mode === "dark"
        ? "dark_mode"
        : "brightness_auto";
  const themeNext =
    mode === "light" ? "Dark" : mode === "dark" ? "System" : "Light";

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("home-scrollbar-hidden");
    return () => root.classList.remove("home-scrollbar-hidden");
  }, []);

  useEffect(() => {
    const chapter = cinemaChapter.current;
    const video = heroVideo.current;
    const pin = chapter?.querySelector<HTMLElement>(".cinema-pin");
    if (!video || !pin) return;
    const revealFrame = () => pin.classList.add("is-ready");
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) revealFrame();
    else video.addEventListener("loadeddata", revealFrame, { once: true });
    return () => video.removeEventListener("loadeddata", revealFrame);
  }, []);

  useEffect(() => {
    const onHashChange = () => setActiveHash(window.location.hash || "#home");
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    const closeMenuOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setHomeMenuOpen(false);
    };
    window.addEventListener("keydown", closeMenuOnEscape);
    return () => window.removeEventListener("keydown", closeMenuOnEscape);
  }, []);

  useEffect(() => {
    const chapter = cinemaChapter.current;
    const video = heroVideo.current;
    if (!chapter || !video) return;
    let frame = 0;
    let stage: typeof cinemaStage = "opening";
    let scrolled = false;
    const update = () => {
      const nextScrolled = window.scrollY > 40;
      if (nextScrolled !== scrolled) {
        scrolled = nextScrolled;
        setHeaderScrolled(nextScrolled);
      }
      const chapterTop = chapter.getBoundingClientRect().top + window.scrollY;
      const progress = getChapterProgress(
        window.scrollY,
        chapterTop,
        chapter.offsetHeight,
        window.innerHeight,
      );
      chapter.style.setProperty("--chapter-progress", String(progress));
      const parallax = prefersReducedMotion || !cinemaMotionEnabled ? 0 : (progress - 0.5) * 12;
      video.style.setProperty("--cinema-parallax", `${parallax}px`);
      const nextStage = progress < 0.34 ? "opening" : progress < 0.67 ? "numbers" : "club";
      if (nextStage !== stage) {
        stage = nextStage;
        chapter.dataset.stage = nextStage;
        setCinemaStage(nextStage);
      }
      video.pause();
      if (video.readyState < HTMLMediaElement.HAVE_METADATA) return;
      if (prefersReducedMotion || !cinemaMotionEnabled) {
        const stillFrame = Math.min(1, Math.max(0, video.duration - 0.04));
        if (!video.seeking && Math.abs(video.currentTime - stillFrame) > 0.04) {
          video.currentTime = stillFrame;
        }
        return;
      }
      if (video.seeking) return;
      const targetTime = getVideoTime(progress, Math.max(0, video.duration - 0.04));
      if (Math.abs(video.currentTime - targetTime) > 0.045) {
        video.currentTime = targetTime;
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    video.addEventListener("loadedmetadata", onScroll);
    video.addEventListener("seeked", onScroll);
    onScroll();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      video.removeEventListener("loadedmetadata", onScroll);
      video.removeEventListener("seeked", onScroll);
    };
  }, [cinemaMotionEnabled, prefersReducedMotion]);

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>(".homepage-main > section:not(#home)")];
    if (prefersReducedMotion || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("home-section-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  useEffect(() => {
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const onMotionPreferenceChange = (event: MediaQueryListEvent) =>
      setPrefersReducedMotion(event.matches);
    motionPreference.addEventListener("change", onMotionPreferenceChange);
    return () =>
      motionPreference.removeEventListener("change", onMotionPreferenceChange);
  }, []);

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
    <div className="editorial-page homepage-motion-page min-h-screen bg-transparent text-on-surface font-body-lg text-body-lg antialiased selection:bg-primary selection:text-on-primary">
      <header className={`homepage-header sticky top-4 z-50 w-full bg-transparent${headerScrolled ? " is-scrolled" : ""}`}>
        <nav className="homepage-nav mx-auto relative flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 md:px-8">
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
          </div>
          <button
            type="button"
            className="homepage-nav-toggle"
            aria-expanded={homeMenuOpen}
            aria-controls="homepage-mobile-nav"
            aria-label={homeMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setHomeMenuOpen((open) => !open)}
          >
            <span className="homepage-nav-bars" aria-hidden="true"><i /><i /><i /></span>
          </button>
          <div id="homepage-mobile-nav" className={`homepage-mobile-nav${homeMenuOpen ? " is-open" : ""}`}>
            {["Home", "Sports", "Memberships", "Coaches", "Tournaments"].map((label) => (
              <a key={label} href={`#${label.toLowerCase()}`} onClick={() => { setActiveHash(`#${label.toLowerCase()}`); setHomeMenuOpen(false); }}>
                {label}
              </a>
            ))}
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

      <a className="cinema-skip-link" href="#main-content">Skip to content</a>
      <main id="main-content" tabIndex={-1} className="homepage-main relative z-10 mx-auto w-full max-w-7xl space-y-24 px-4 pb-20 pt-6 md:px-8">
        <section
          id="home"
          ref={cinemaChapter}
          data-stage="opening"
          className="cinema-chapter scroll-mt-0"
          aria-label="Sports Club cinematic introduction"
        >
          <div className="cinema-pin">
            <video
              ref={heroVideo}
              className="cinema-video"
              data-testid="homepage-hero-video"
              muted
              playsInline
              aria-hidden="true"
              preload="auto"
            >
              <source src="/videos/hero-enhanced-1080p48.webm" type="video/webm" />
              <source src="/videos/hero-enhanced-1080p48.mp4" type="video/mp4" />
            </video>
            <div className="cinema-shade" aria-hidden="true" />

            <div className="cinema-copy cinema-opening" aria-hidden={cinemaStage !== "opening"}>
              <p className="cinema-kicker">Sports Club <span>Est. 1998 · Mumbai</span></p>
              <h1 className="cinema-headline"><span>EVERY REP</span><span>IS EARNED.</span></h1>
              <p className="cinema-lede">Find coaching, courts, and club competitions in one place.</p>
              <div className="cinema-actions">
                <a className="cinema-primary" href="#memberships">Explore memberships</a>
                <a className="cinema-secondary" href="#login" onClick={() => modeLabel("login")}>Open club portal</a>
              </div>
            </div>

            <div className="cinema-copy cinema-numbers" aria-hidden={cinemaStage !== "numbers"}>
              <p className="cinema-kicker">A club built session by session</p>
              <h2>Built for the next<br />personal best.</h2>
              <div className="cinema-stat-line" aria-label="Sports Club by the numbers">
                {[
                  { value: 12, label: "sports" },
                  { value: 48, label: "coaches" },
                  { value: 2400, label: "members" },
                  { value: 25, label: "years in Mumbai" },
                ].map((stat) => (
                  <CountUpMetric key={stat.label} {...stat} reducedMotion={prefersReducedMotion || !cinemaMotionEnabled} enabled={cinemaStage === "numbers"} />
                ))}
              </div>
            </div>

            <div className="cinema-copy cinema-club" aria-hidden={cinemaStage !== "club"}>
              <p className="cinema-kicker">Find your pace</p>
              <h2>One club.<br />Every kind of drive.</h2>
              <div className="cinema-club-facts">
                <p><span>Open today</span><strong>6 am — 10 pm</strong></p>
                <p><span>On the grounds</span><strong>Olympic Track &amp; Turf</strong></p>
                <p><span>Coaching</span><strong>Specialists across the club</strong></p>
              </div>
              <div className="cinema-marquee" aria-label="Sports at Sports Club">
                <div className="cinema-marquee-head">
                  <span>12 ways to play</span>
                  <button type="button" onClick={() => setMarqueePaused((paused) => !paused)} aria-pressed={marqueePaused} aria-label={marqueePaused ? "Resume sports marquee" : "Pause sports marquee"}>{marqueePaused ? "Resume" : "Pause"}</button>
                </div>
                <div className={`cinema-marquee-window${marqueePaused || prefersReducedMotion || !cinemaMotionEnabled ? " is-paused" : ""}`} tabIndex={0}>
                  <div className="cinema-marquee-track">
                    <div className="cinema-marquee-run">{clubSports.map(({ sport_name }) => <span key={sport_name}>{sport_name}</span>)}</div>
                    <div className="cinema-marquee-run" aria-hidden="true">{clubSports.map(({ sport_name }) => <span key={sport_name}>{sport_name}</span>)}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="sr-only">
              <h2>Sports Club at a glance</h2>
              <p>12 sports, 48 coaches, more than 2,400 members, and over 25 years in Mumbai.</p>
              <h2>Sports and facilities</h2>
              <p>Open today, 6 am to 10 pm. Featured venue: Olympic Track and Turf.</p>
              <p>Sports offered: {clubSports.map(({ sport_name }) => sport_name).join(", ")}.</p>
            </div>

            <button
              type="button"
              className="cinema-motion-toggle"
              onClick={() => setCinemaMotionEnabled((enabled) => !enabled)}
              aria-pressed={!cinemaMotionEnabled || prefersReducedMotion}
              aria-label={prefersReducedMotion ? "Background motion disabled by system preference" : cinemaMotionEnabled ? "Pause background motion" : "Enable background motion"}
              disabled={prefersReducedMotion}
            >
              <span aria-hidden="true">{cinemaMotionEnabled && !prefersReducedMotion ? "Ⅱ" : "▶"}</span>
              <span>{prefersReducedMotion ? "Reduced motion" : cinemaMotionEnabled ? "Pause motion" : "Play motion"}</span>
            </button>
            <span className="cinema-scroll-hint">Scroll to move through the club</span>
            <div className="cinema-progress" aria-hidden="true"><span /></div>
          </div>
        </section>

        <section id="why-join" className="homepage-why scroll-mt-28">
          <div className="why-heading"><p>Made for the work and the win</p><h2>More than a place to train.</h2></div>
          <div className="why-list">
            {features.map(([title, copy], index) => (
              <article key={title}>
                <span className="why-index">0{index + 1}</span>
                <div><h3>{title}</h3><p>{copy}</p></div>
              </article>
            ))}
          </div>
        </section>

        <section id="sports" className="scroll-mt-28 space-y-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="font-headline-lg text-headline-lg">Find your game</h2>
            </div>
            <p className="max-w-md font-body-md text-body-md text-on-surface-variant">
              Four ways to move. Start with the sport you want to play.
            </p>
          </div>
          <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {sportCards.map((sport) => (
              <a
                key={sport.name}
                href="#memberships"
                className="group flex min-w-0 flex-col text-inherit no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                <div className="aspect-[4/3] overflow-hidden bg-surface-container-low">
                  <img
                    className="sport-photo h-full w-full object-cover"
                    src={sport.image}
                    alt={`${sport.name} arena`}
                  />
                </div>
                <div className="mt-4 border-t border-outline-variant/50 pt-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                    <h3 className="font-headline-sm text-headline-sm">{sport.name}</h3>
                    <span className="text-xs text-on-surface-variant">{sport.detail}</span>
                  </div>
                  <p className="mt-2 text-sm text-on-surface-variant">{sport.copy}</p>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section id="coaches" className="scroll-mt-28 space-y-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="font-headline-lg text-headline-lg">Meet the coaches</h2>
            <p className="max-w-md font-body-md text-body-md text-on-surface-variant">
              Seven coaches bring specialist experience across the club’s sports.
            </p>
          </div>
          <div className="relative overflow-hidden rounded-md bg-inverse-surface p-6 text-inverse-on-surface md:p-10">
            <div className="relative z-10 grid items-center gap-8 md:grid-cols-12">
              <div className="flex justify-center md:col-span-4">
                <div className="flex aspect-square w-full max-w-[260px] items-center justify-center overflow-hidden rounded-sm bg-white p-4">
                  <img
                    src="/images/ego-jinpachi.png"
                    alt="Ego Jinpachi, head coach"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
              <div className="space-y-4 md:col-span-8">
                <p className="text-sm text-inverse-primary">Head coach / football</p>
                <h3 className="font-headline-lg text-headline-lg">
                  Ego Jinpachi
                </h3>
                <p className="max-w-2xl font-body-lg text-body-lg text-surface-variant">
                  {coachProfiles[1].bio}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-2 text-sm text-surface-variant">
                  <span>22 years coaching</span>
                  <span aria-hidden="true" className="text-inverse-primary">·</span>
                  <span>Tactical &amp; striker development</span>
                  <a
                    href="#memberships"
                    className="rounded-md bg-primary px-4 py-2 font-label-md text-label-md font-semibold text-on-primary transition-colors hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-inverse-primary"
                  >
                    Explore coaching
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div>
            <p className="mb-3 text-sm text-on-surface-variant">
              Browse the coaching team
            </p>
            <div className="grid border-t border-outline-variant/50 sm:grid-cols-2">
              {coaches.map((coach) => (
                <button
                  type="button"
                  key={coach.coach_id}
                  onClick={() => setActiveCoach(coach)}
                  aria-label={`View ${coach.name} profile`}
                  title={`View ${coach.name} profile`}
                  className="group flex w-full cursor-pointer appearance-none items-center gap-3.5 border-0 border-b border-solid border-outline-variant/50 bg-transparent px-2 py-4 text-left text-on-surface transition-colors hover:bg-surface-container-low/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden bg-surface-container-low p-1.5">
                    <img
                      src={`/images/${egoCoachImages[coach.sport_id]}`}
                      alt=""
                      className="h-full w-full object-contain"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-body-lg text-body-lg font-semibold transition-colors group-hover:text-primary">
                      {coach.name}
                    </span>
                    <span className="block font-body-md text-body-md text-on-surface-variant">
                      {coach.sport_name} · {coach.experience} yrs
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section id="memberships" className="scroll-mt-28 space-y-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="font-headline-lg text-headline-lg">Choose a membership</h2>
            <p className="max-w-md font-body-md text-body-md text-on-surface-variant">
              Pick a pass for the week you have. Change plans as your routine grows.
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
                className={`flex flex-col justify-between gap-8 rounded-md p-7 ${plan.slug === "gold" ? "bg-primary text-on-primary" : "border border-outline-variant/50 bg-surface-container-lowest"}`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-headline-sm text-headline-sm ${plan.slug === "gold" ? "text-on-primary" : ""}`}
                    >
                      {plan.name}
                    </span>
                    <span
                      className={`px-2 py-1 font-label-sm text-label-sm ${plan.slug === "gold" ? "bg-primary-fixed font-semibold text-on-primary-fixed" : plan.slug === "silver" ? "bg-secondary-fixed text-on-secondary-container" : "bg-surface-container text-on-surface-variant"}`}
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
                  className={`w-full rounded-md py-3 text-center font-label-md text-label-md font-semibold transition-colors ${plan.slug === "gold" ? "bg-surface-container-lowest text-on-surface hover:bg-primary-fixed" : "bg-surface-container-high text-on-surface hover:bg-inverse-surface hover:text-inverse-on-surface"}`}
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
              <h2 className="font-headline-lg text-headline-lg">On the calendar</h2>
            </div>
            <button
              type="button"
              onClick={() => setScheduleOpen((open) => !open)}
              className="inline-flex appearance-none items-center gap-2 rounded-none border-0 border-b border-solid border-primary bg-transparent px-0 py-1 font-label-md text-label-md text-primary hover:border-on-surface hover:text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              {scheduleOpen ? "Hide full schedule" : "View full schedule"}
            </button>
          </div>
          <div
            className="w-full max-w-5xl border-t border-outline-variant/50"
            data-testid="tournament-list"
          >
            {tournaments.map((tournament) => (
              <article
                key={tournament.tournament_id}
                className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-x-4 gap-y-2 border-b border-outline-variant/50 py-5 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-5"
              >
                <time className="text-sm tabular-nums text-on-surface-variant">
                  {formatDate(tournament.start_date)}
                </time>
                <div className="flex min-w-0 flex-wrap items-center gap-x-7 gap-y-2">
                  <div className="min-w-0">
                    <h3 className="font-headline-sm text-headline-sm">
                      {tournament.tournament_name}
                    </h3>
                    <p className="mt-1 text-sm text-on-surface-variant">
                      {tournament.sport_name} · {tournament.venue}
                    </p>
                  </div>
                  <a
                    href={user ? "/dashboard" : "#login"}
                    onClick={!user ? openLogin : undefined}
                    className="inline-flex w-fit items-center border-b border-transparent py-1 text-sm font-semibold text-primary hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    Register squad
                  </a>
                </div>
              </article>
            ))}
            {!tournaments.length ? <div className="py-8 text-on-surface-variant">There are no upcoming tournaments on the calendar yet. <Link className="ml-1 font-semibold text-primary underline underline-offset-4" to="/tournaments">Explore tournaments</Link></div> : null}
          </div>
          {scheduleOpen ? (
            <div className="border-y border-outline-variant/50">
              <h3 className="py-4 font-headline-sm text-headline-sm">
                Club season fixtures
              </h3>
              {tournaments.map((tournament) => (
                <div
                  key={tournament.tournament_id}
                  className="grid grid-cols-[minmax(5.5rem,0.3fr)_minmax(0,1fr)] gap-x-5 gap-y-1 border-t border-outline-variant/50 py-3 sm:grid-cols-[minmax(8rem,0.3fr)_minmax(0,1fr)]"
                >
                  <time className="text-sm tabular-nums text-on-surface-variant">
                    {formatDate(tournament.start_date)}
                  </time>
                  <p className="font-medium">{tournament.tournament_name}</p>
                  <span className="col-start-2 text-sm text-on-surface-variant">
                    {tournament.sport_name} · {tournament.venue}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </section>

        <section id="login" className="scroll-mt-28 space-y-8">
          <div className="overflow-hidden rounded-md bg-inverse-surface p-6 text-inverse-on-surface md:p-12">
            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-6">
                <h2 className="max-w-[14ch] font-headline-lg text-headline-lg">
                  Make your next move count.
                </h2>
                <p className="max-w-lg font-body-lg text-body-lg text-surface-variant">
                  Find the membership that fits your week, then get out there.
                </p>
                <a className="cinema-primary" href="#memberships">Explore memberships</a>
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

      <footer className="homepage-footer relative z-10 mx-auto w-full max-w-7xl px-4 pb-8 md:px-8">
        <a href="#home" className="homepage-footer-brand">Sports Club <span>Est. 1998 · Mumbai</span></a>
        <nav aria-label="Footer navigation">
          <a href="#sports">Sports</a>
          <a href="#memberships">Memberships</a>
          <a href="#coaches">Coaches</a>
          <a href="#tournaments">Tournaments</a>
          {user ? <Link to="/dashboard">Dashboard</Link> : <><Link to="/login">Sign in</Link><Link to="/signup">Create account</Link></>}
          <a href={import.meta.env.VITE_ADMIN_URL || "/admin/"}>Admin</a>
        </nav>
        <p>© 2026 Sports Club, Mumbai</p>
      </footer>
      <CoachSpotlight
        coach={activeCoach}
        onClose={() => setActiveCoach(null)}
      />
    </div>
  );
}
