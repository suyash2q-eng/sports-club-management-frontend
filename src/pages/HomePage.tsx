import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MEMBERSHIP_PLANS } from "@/config/plans";
import { useAuth } from "@/features/auth/AuthContext";
import { useSportsQuery, useTournamentsQuery } from "@/hooks/queries";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { formatDate, formatDayNumber } from "@/lib/dates";
import { useToast } from "@/components/ui/ToastProvider";
import { Icon as BootstrapIcon } from "@/components/ui/Icon";
import { FooterBike } from "@/components/FooterBike";
import { ThemeToggle } from "@/components/ThemeToggle";
import { errorMessage } from "@/services";
import { getChapterProgress, getVideoTime } from "./homeScroll";
import { getTournamentSchedule, getUpcomingTournaments } from "./homeData";
import { getTournamentPhase } from "./competitionData";
import { editorialCoaches, type EditorialCoach } from "./editorialCoaches";
import { sponsorBrands } from "./sponsorBrands";

const sportCards = [
  {
    name: "Football",
    detail: "Turf pitches",
    copy: "Find your side of the game, from training to matchday.",
    image: "/images/gallery-football.jpg",
    imageAlt: "Players contest the ball during an Iranian women's football league match.",
    imageCredit: "sidafdooa · CC0, resized to 1280px",
    imageSource: "https://commons.wikimedia.org/wiki/File:Malavan_FC_women%27s_football_in_Iran_-_53760911337.jpg",
    imageWidth: 1280,
    imageHeight: 794,
  },
  {
    name: "Tennis",
    detail: "Clay and hard courts",
    copy: "Build your game with court time and coaching.",
    image: "/images/gallery-tennis.jpg",
    imageAlt: "Novak Djokovic returns a backhand during the 2024 French Open.",
    imageCredit: "Kuberzog; crop Laitche; edit PetarM · CC BY 4.0, resized to 1280px",
    imageSource: "https://commons.wikimedia.org/wiki/File:Novak_Djokovic_-_Roland-Garros_-_28.05.2024_croped.jpg",
    imageWidth: 1280,
    imageHeight: 759,
  },
  {
    name: "Swimming",
    detail: "50-metre pool",
    copy: "Make room for lane sessions and all four strokes.",
    image: "/images/gallery-swimming.jpg",
    imageAlt: "A swimmer races between red lane dividers in a competitive pool.",
    imageCredit: "RJ Photos UK · CC BY 2.0, resized to 1280px",
    imageSource: "https://commons.wikimedia.org/wiki/File:Swimming_(7737966054).jpg",
    imageWidth: 1280,
    imageHeight: 853,
  },
  {
    name: "Basketball",
    detail: "Indoor court",
    copy: "Get a run in, work on your shot, bring your team.",
    image: "/images/gallery-basketball.jpg",
    imageAlt: "Players compete in a 3x3 basketball tournament in Qatar.",
    imageCredit: "U.S. Air Force / SrA Dieondiere Jefferies · Public domain, resized to 1280px",
    imageSource: "https://commons.wikimedia.org/wiki/File:Qatari_Military_Basketball_Tournament_(9081019).jpg",
    imageWidth: 1280,
    imageHeight: 852,
  },
];

interface HomepageFeature {
  title: string;
  copy: string;
  image: string | null;
  imageWidth?: number;
  imageHeight?: number;
  scene: string;
  caption: string;
}

const features: HomepageFeature[] = [
  {
    title: "Coaching",
    copy: "Work with specialists across the club, from your first session to matchday.",
    image: "/images/homepage-coaching.jpg",
    imageWidth: 1600,
    imageHeight: 1067,
    scene: "coaching",
    caption: "Find the next gear",
  },
  {
    title: "Room to play",
    copy: "Move between turf, courts, the pool, and spaces to recover.",
    image: "/images/homepage-courts.jpg",
    imageWidth: 1600,
    imageHeight: 1067,
    scene: "space",
    caption: "Find your court",
  },
  {
    title: "Club life",
    copy: "Join seasonal leagues and tournaments alongside your regular training.",
    image: "/images/homepage-club-team.jpg",
    imageWidth: 1600,
    imageHeight: 1067,
    scene: "club",
    caption: "Make it a team sport",
  },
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

function FeatureMotion({ scene }: { scene: string }) {
  return (
    <svg className="why-motion" data-scene={scene} viewBox="0 0 720 480" fill="none" aria-hidden="true">
      <path className="why-boundary" d="M48 38h624v404H48z" />
      {scene === "coaching" ? (
        <g className="why-play">
          <path className="why-route" d="M110 350c112-10 100-152 220-154s132 92 278-62" />
          <path className="why-route why-route-secondary" d="M110 350c104-106 246 76 498-216" />
          <circle className="why-target" cx="330" cy="196" r="48" />
          <circle className="why-point" cx="110" cy="350" r="9" />
          <circle className="why-point" cx="608" cy="134" r="9" />
        </g>
      ) : scene === "space" ? (
        <g className="why-play">
          <path d="M360 38v404M48 240h624M48 38h624v404H48z" />
          <circle cx="360" cy="240" r="63" />
          <path d="M48 135h92v210H48m532-210h92v210h-92" />
          <path className="why-route" d="M122 378c86-52 126-165 238-140s132 73 239-117" />
          <circle className="why-point" cx="122" cy="378" r="9" />
          <circle className="why-point" cx="599" cy="121" r="9" />
        </g>
      ) : (
        <g className="why-play">
          <path className="why-route" d="M152 142c62 81 141 87 208 98s148 17 208 98" />
          <path className="why-route why-route-secondary" d="M152 338c63-78 142-87 208-98s145-20 208-98" />
          <circle className="why-target" cx="360" cy="240" r="75" />
          <circle className="why-point" cx="152" cy="142" r="11" />
          <circle className="why-point" cx="568" cy="338" r="11" />
          <circle className="why-point" cx="152" cy="338" r="11" />
          <circle className="why-point" cx="568" cy="142" r="11" />
        </g>
      )}
    </svg>
  );
}

function FixtureGlyph({ sport }: { sport: string }) {
  const kind = sport.toLowerCase();
  return (
    <svg className={`fixture-glyph fixture-glyph-${kind}`} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="27" />
      {kind.includes("football") ? (
        <path d="m32 17 10 7-4 12H26l-4-12 10-7Zm-10 7-9 2m25-2 9 2M26 36l-7 10m19-10 7 10M32 17v-9m0 53V36" />
      ) : kind.includes("tennis") ? (
        <path d="M18 45c16-2 28-16 28-27M17 19c16 2 28 16 30 27" />
      ) : kind.includes("basket") ? (
        <path d="M32 5c-3 17-3 37 0 54M5 32c17-3 37-3 54 0M13 13c12 7 19 26 19 38m19-38C39 20 32 39 32 51" />
      ) : (
        <path d="M10 23c7-8 13 8 20 0s13 8 21 0m-41 18c7-8 13 8 20 0s13 8 21 0" />
      )}
    </svg>
  );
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
  coach: EditorialCoach | null;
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
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-scrim/60 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="coach-spotlight-modal relative w-full max-w-4xl overflow-hidden bg-inverse-surface p-6 text-inverse-on-surface shadow-2xl md:p-10"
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
            stroke="rgb(var(--sc-inverse-primary))"
            strokeDasharray="6 6"
            strokeWidth="2"
          />
          <circle
            cx="560"
            cy="260"
            r="180"
            stroke="rgb(var(--sc-inverse-primary))"
            strokeWidth="1.5"
          />
        </svg>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close coach profile"
          className="absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full bg-inverse-on-surface/10 hover:bg-inverse-on-surface/20"
        >
          <Icon>close</Icon>
        </button>
        <div className="relative z-10 grid items-center gap-8 md:grid-cols-12">
          <div className="flex justify-center md:col-span-4">
            <img
              className="coach-modal-image aspect-square w-full max-w-[260px] object-cover"
              src={coach.image}
              alt={coach.imageAlt}
              width={coach.width}
              height={coach.height}
            />
          </div>
          <div className="space-y-4 md:col-span-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-inverse-on-surface/10 px-4 py-1.5 font-label-md text-label-md tracking-widest text-inverse-primary">
              <span className="h-2 w-2 rounded-full bg-inverse-primary" />
              EDITORIAL SPOTLIGHT · {coach.sport.toUpperCase()}
            </span>
            <h2
              id="modal-coach-name"
              className="font-headline-lg text-headline-lg"
            >
              {coach.name}
            </h2>
            <p className="max-w-2xl font-body-lg text-body-lg text-surface-variant">
              {coach.bio}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <span className="rounded-full bg-inverse-on-surface/10 px-4 py-2 font-label-md text-label-md text-inverse-primary">
                {coach.role}
              </span>
              <a className="rounded-full bg-inverse-on-surface/10 px-4 py-2 font-label-md text-label-md underline underline-offset-4" href={coach.source} target="_blank" rel="noreferrer">
                Photo: {coach.credit} · {coach.license}
              </a>
              <a
                href="#memberships"
                onClick={onClose}
                className="rounded-full bg-primary px-5 py-2 font-label-md text-label-md font-semibold text-on-primary"
              >
                Explore memberships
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
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const sportsQuery = useSportsQuery();
  const tournamentsQuery = useTournamentsQuery();
  const clubSports = sportsQuery.data || [];
  const tournamentData = tournamentsQuery.data || [];
  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const allFixtures = getTournamentSchedule(tournamentData);
  const tournaments = getUpcomingTournaments(tournamentData, today);
  const [activeCoach, setActiveCoach] = useState<EditorialCoach | null>(null);
  const [selectedCoachId, setSelectedCoachId] = useState<string | null>(null);
  const [activeFeature, setActiveFeature] = useState(0);
  const [activeSportIndex, setActiveSportIndex] = useState(0);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [homeMenuOpen, setHomeMenuOpen] = useState(false);
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [sponsorsPaused, setSponsorsPaused] = useState(false);
  const [cinemaMotionEnabled, setCinemaMotionEnabled] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [cinemaStage, setCinemaStage] = useState<"opening" | "numbers" | "club">("opening");
  const cinemaChapter = useRef<HTMLElement>(null);
  const heroVideo = useRef<HTMLVideoElement>(null);
  const sportsTrack = useRef<HTMLDivElement>(null);
  const coachStoryTrack = useRef<HTMLDivElement>(null);
  const homepageFooter = useRef<HTMLElement>(null);
  const [activeHash, setActiveHash] = useState(window.location.hash || "#home");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const selectedCoach =
    editorialCoaches.find((coach) => coach.id === selectedCoachId) || editorialCoaches[0];
  const selectedCoachIndex = editorialCoaches.findIndex((coach) => coach.id === selectedCoach.id);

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
    const track = sportsTrack.current;
    if (!track) return;
    let frame = 0;

    const updateActiveSport = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (prefersReducedMotion || window.innerWidth <= 991) {
          setActiveSportIndex((current) => current === 0 ? current : 0);
          return;
        }

        const scrollDistance = Math.max(1, track.offsetHeight - window.innerHeight);
        const progress = Math.min(
          0.9999,
          Math.max(0, -track.getBoundingClientRect().top / scrollDistance),
        );
        const nextIndex = Math.min(sportCards.length - 1, Math.floor(progress * sportCards.length));
        setActiveSportIndex((current) => current === nextIndex ? current : nextIndex);
      });
    };

    updateActiveSport();
    window.addEventListener("scroll", updateActiveSport, { passive: true });
    window.addEventListener("resize", updateActiveSport);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateActiveSport);
      window.removeEventListener("resize", updateActiveSport);
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    const track = coachStoryTrack.current;
    const steps = track?.querySelectorAll<HTMLElement>(".coach-story-step");
    if (!track || !steps?.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      () => {
        const viewportCenter = window.innerHeight / 2;
        let closestStep = steps[0];
        let closestDistance = Number.POSITIVE_INFINITY;

        steps.forEach((step) => {
          const bounds = step.getBoundingClientRect();
          const distance = viewportCenter < bounds.top
            ? bounds.top - viewportCenter
            : viewportCenter > bounds.bottom
              ? viewportCenter - bounds.bottom
              : 0;
          if (distance >= closestDistance) return;
          closestStep = step;
          closestDistance = distance;
        });

        const coachId = closestStep.getAttribute("data-coach-id");
        if (coachId) setSelectedCoachId((current) => current === coachId ? current : coachId);
      },
      { rootMargin: "-36% 0px -36% 0px", threshold: [0, 0.1, 0.35, 0.7] },
    );
    steps.forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const track = coachStoryTrack.current;
    if (!track || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      editorialCoaches.forEach((coach) => {
        const image = new Image();
        image.src = coach.image;
      });
      observer.disconnect();
    }, { rootMargin: "500px 0px" });
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const sections = ["home", "sports", "memberships", "coaches", "tournaments"]
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveHash(`#${visible.target.id}`);
      },
      { rootMargin: "-18% 0px -62% 0px", threshold: [0, 0.2, 0.45, 0.7] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const closeMenuOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setHomeMenuOpen(false);
    };
    window.addEventListener("keydown", closeMenuOnEscape);
    return () => window.removeEventListener("keydown", closeMenuOnEscape);
  }, []);

  useEffect(() => {
    const footer = homepageFooter.current;
    if (!footer) return;
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      footer.classList.add("is-visible");
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      footer.classList.add("is-visible");
      observer.disconnect();
    }, { threshold: 0.08 });
    observer.observe(footer);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  useEffect(() => {
    const chapter = cinemaChapter.current;
    const video = heroVideo.current;
    const pin = chapter?.querySelector<HTMLElement>(".cinema-pin");
    if (!chapter || !video || !pin) return;
    let frame = 0;
    let stage: typeof cinemaStage = "opening";
    let scrolled = false;
    const nextSection = document.getElementById("why-join");
    if (nextSection) nextSection.inert = !prefersReducedMotion;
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
      const handoff = prefersReducedMotion
        ? 0
        : Math.min(1, Math.max(0, (progress - 0.8) / 0.2));
      pin.style.setProperty("--hero-handoff", String(handoff));
      pin.style.setProperty("--hero-handoff-y", `${(1 - handoff) * 18}px`);
      if (nextSection) {
        if (prefersReducedMotion) {
          nextSection.inert = false;
          nextSection.style.removeProperty("--hero-handoff");
          nextSection.style.removeProperty("--hero-handoff-y");
        } else {
          nextSection.inert = handoff < 0.15;
          nextSection.style.setProperty("--hero-handoff", String(handoff));
          nextSection.style.setProperty("--hero-handoff-y", `${(1 - handoff) * 18}px`);
        }
      }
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
  const featuredTournaments = tournaments.slice(0, 3);
  const fullSchedule = [
    ...tournaments,
    ...allFixtures.filter((fixture) => fixture.end_date < today),
  ];
  const hasAdditionalFixtures = fullSchedule.length > featuredTournaments.length;

  return (
    <div className="editorial-page homepage-motion-page min-h-screen bg-transparent text-on-surface font-body-lg text-body-lg antialiased selection:bg-primary selection:text-on-primary">
      <a className="cinema-skip-link" href="#main-content">Skip to content</a>
      <header className={`homepage-header${headerScrolled ? " is-scrolled" : ""}`}>
        <nav className="homepage-nav" aria-label="Main navigation">
          <a className="homepage-brand" href="#home" aria-label="Sports Club home">
            <span>SPORTS CLUB</span>
          </a>
          <div className="homepage-nav-links">
            {["Home", "Sports", "Memberships", "Coaches", "Tournaments"].map((label) => {
              const hash = `#${label.toLowerCase()}`;
              return (
                <a
                  key={label}
                  data-nav-link
                  aria-current={activeHash === hash ? "location" : undefined}
                  className="homepage-nav-link"
                  href={hash}
                  onClick={() => setActiveHash(hash)}
                >
                  {label}
                </a>
              );
            })}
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
              <a key={label} aria-current={activeHash === `#${label.toLowerCase()}` ? "location" : undefined} href={`#${label.toLowerCase()}`} onClick={() => { setActiveHash(`#${label.toLowerCase()}`); setHomeMenuOpen(false); }}>
                {label}
              </a>
            ))}
          </div>
          <div className="homepage-actions">
            <ThemeToggle className="homepage-theme-toggle" />
            {user ? (
              <>
                <Link
                  className="homepage-dashboard"
                  to="/dashboard"
                >
                  Dashboard
                </Link>
                <button
                  className="homepage-signout"
                  onClick={() => void logout().then(() => navigate("/"))}
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <a
                  className="homepage-signin homepage-signin-link"
                  href="#login"
                  onClick={() => modeLabel("login")}
                >
                  Sign in
                </a>
                <a
                  className="homepage-join"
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
              <div className="cinema-marquee" role="group" aria-label="Sports and training brands">
                <span className="cinema-sports-label">Brands that move sport</span>
                <div className={`cinema-marquee-window${sponsorsPaused ? " is-paused" : ""}`}>
                  <div className="cinema-marquee-track" data-testid="cinema-marquee-track">
                    {[0, 1].map((copy) => (
                      <ul className="cinema-marquee-list" key={copy} aria-hidden={copy === 1 || undefined}>
                        {sponsorBrands.map(({ name, icon }) => (
                          <li className="cinema-brand-mark" key={name}>
                            <span>{name}</span>
                            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                              <path d={icon.path} />
                            </svg>
                          </li>
                        ))}
                      </ul>
                    ))}
                  </div>
                </div>
                <div className="cinema-marquee-footer">
                  <span>Independent sports brands</span>
                  <button
                    className="cinema-marquee-toggle"
                    type="button"
                    aria-pressed={sponsorsPaused || prefersReducedMotion}
                    aria-label={prefersReducedMotion ? "Brand movement disabled by system preference" : sponsorsPaused ? "Play brand logo movement" : "Pause brand logo movement"}
                    disabled={prefersReducedMotion}
                    onClick={() => setSponsorsPaused((paused) => !paused)}
                  >
                    {prefersReducedMotion ? "Reduced motion" : sponsorsPaused ? "Play logos" : "Pause logos"}
                  </button>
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
          <div className="why-heading">
            <p className="home-section-kicker"><span />Made for the work and the win</p>
            <h2>More than a place to train.</h2>
            <p className="why-intro">A good session changes more than your stats. Find the people, space, and coaching that keep you coming back.</p>
            <div className="why-selector" role="group" aria-label="Explore what makes the club">
              {features.map((feature, index) => (
                <button
                  key={feature.title}
                  type="button"
                  aria-pressed={activeFeature === index}
                  className={`why-choice${activeFeature === index ? " is-active" : ""}`}
                  style={{ "--why-order": index } as CSSProperties}
                  onClick={() => setActiveFeature(index)}
                >
                  <span className="why-index">0{index + 1}</span>
                  <span className="why-choice-copy">
                    <strong>{feature.title}</strong>
                    <span>{feature.copy}</span>
                  </span>
                  <span className="why-choice-mark" aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
          </div>
          <div className="why-visual" data-scene={features[activeFeature].scene}>
            {features[activeFeature].image ? (
              <img
                key={features[activeFeature].image}
                className="why-photo"
                src={features[activeFeature].image ?? undefined}
                alt=""
                width={features[activeFeature].imageWidth}
                height={features[activeFeature].imageHeight}
                loading="lazy"
              />
            ) : null}
            <div className="why-photo-shade" aria-hidden="true" />
            <FeatureMotion key={features[activeFeature].scene} scene={features[activeFeature].scene} />
            <div className="why-visual-caption" aria-live="polite">
              <span>0{activeFeature + 1} / 03</span>
              <strong key={features[activeFeature].caption}>{features[activeFeature].caption}</strong>
            </div>
          </div>
        </section>

        <section id="sports" className="homepage-sports scroll-mt-28">
          <div className="homepage-sports-track" ref={sportsTrack} data-testid="homepage-sports-track">
            <div className="homepage-sports-stage">
              <div className="home-section-heading homepage-sports-heading">
                <div>
                  <h2 className="font-headline-lg text-headline-lg">Find your game</h2>
                </div>
                <p className="max-w-md font-body-md text-body-md text-on-surface-variant">
                  Four ways to move. Start with the sport you want to play.
                </p>
              </div>
              <div className="homepage-sports-cards" role="group" aria-label="Explore four club sports">
                {sportCards.map((sport, index) => {
                  const isActive = activeSportIndex === index;
                  return (
                    <a
                      key={sport.name}
                      href="/sports"
                      data-testid="homepage-sport-card"
                      data-sport={sport.name.toLowerCase()}
                      aria-current={isActive ? "step" : undefined}
                      aria-label={`${sport.name}. ${sport.detail}. ${sport.copy} Explore ${sport.name} programs.`}
                      style={{ "--sport-order": index } as CSSProperties}
                      className={`homepage-sport-card${isActive ? " is-active" : ""}`}
                      onFocus={() => setActiveSportIndex(index)}
                    >
                      <img
                        className="homepage-sport-photo"
                        src={sport.image}
                        alt={sport.imageAlt}
                        width={sport.imageWidth}
                        height={sport.imageHeight}
                        loading="lazy"
                      />
                      <span className="homepage-sport-shade" aria-hidden="true" />
                      <span className="homepage-sport-index" aria-hidden="true">0{index + 1} / 04</span>
                      <span className="homepage-sport-copy">
                        <span className="homepage-sport-name">{sport.name}</span>
                        <span className="homepage-sport-detail">{sport.detail}</span>
                        <span className="homepage-sport-description">{sport.copy}</span>
                        <span className="homepage-sport-link">Explore {sport.name}<Icon>arrow_forward</Icon></span>
                      </span>
                    </a>
                  );
                })}
              </div>
              <p className="sr-only" aria-live="polite">{sportCards[activeSportIndex].name} is featured.</p>
            </div>
          </div>
          <div className="homepage-sports-credits" aria-label="Photo credits">
            <span>Real-event photo credits:</span>
            {sportCards.map((sport) => (
              <span key={sport.name}>
                {sport.name}: <a href={sport.imageSource} target="_blank" rel="noreferrer">{sport.imageCredit}</a>
              </span>
            ))}
          </div>
        </section>

        <section id="coaches" className="homepage-coaches scroll-mt-28">
          <div className="home-section-heading">
            <div>
              <p className="home-section-kicker"><span />The people behind the progress</p>
              <h2 className="font-headline-lg text-headline-lg">Meet the coaches</h2>
            </div>
            <p>Seven professional voices, from Olympic podiums to world championships.</p>
          </div>
          <div className="coach-story-track" ref={coachStoryTrack}>
            <div className="coach-story-visual">
              <div className="coach-artwork" data-sport={selectedCoach.sport.toLowerCase().replace(/\s+/g, "-")}>
                {selectedCoach ? (
                  <img
                    key={selectedCoach.id}
                    className="coach-action-image coach-portrait-image"
                    src={selectedCoach.image}
                    alt={selectedCoach.imageAlt}
                    width={selectedCoach.width}
                    height={selectedCoach.height}
                    loading="eager"
                    fetchPriority="high"
                  />
                ) : <span className="coach-loading">Loading the roster…</span>}
                <span className="coach-art-index" aria-hidden="true">{String(selectedCoachIndex + 1).padStart(2, "0")}</span>
                <span className="coach-art-caption">{selectedCoach.sport} / {selectedCoach.role}</span>
                {selectedCoach ? (
                  <a
                    className="coach-photo-credit"
                    href={selectedCoach.source}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Photo: {selectedCoach.credit} · {selectedCoach.license}
                  </a>
                ) : null}
              </div>
            </div>
            <div className="coach-story-steps" role="group" aria-label="Coach profiles">
              {editorialCoaches.map((coach, index) => (
                <article
                  key={coach.id}
                  className="coach-story-step"
                  data-coach-id={coach.id}
                  data-coach-sport={coach.sport.toLowerCase().replace(/\s+/g, "-")}
                  aria-current={selectedCoach.id === coach.id ? "step" : undefined}
                >
                  <p className="coach-specialty"><span>{String(index + 1).padStart(2, "0")}</span>{coach.sport} / {coach.role}</p>
                  <h3 className="coach-name">{coach.name}</h3>
                  <p className="coach-bio">{coach.bio}</p>
                  <div className="coach-facts">
                    <span>Professional profile</span>
                    <span>Independent editorial feature</span>
                  </div>
                  <div className="coach-actions">
                    <button type="button" onClick={() => setActiveCoach(coach)}>View coach profile</button>
                    <Link to="/coaches">Explore coaching <Icon>arrow_forward</Icon></Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <div className="coach-roster" role="group" aria-label="Select a professional coach">
            {editorialCoaches.map((coach, index) => (
              <button
                type="button"
                key={coach.id}
                aria-pressed={selectedCoach.id === coach.id}
                data-coach-sport={coach.sport.toLowerCase().replace(/\s+/g, "-")}
                className={`coach-roster-item${selectedCoach.id === coach.id ? " is-active" : ""}`}
                onClick={() => {
                  setSelectedCoachId(coach.id);
                  const scrollTarget = prefersReducedMotion || window.innerWidth <= 991
                    ? coachStoryTrack.current?.querySelector<HTMLElement>(".coach-story-visual")
                    : coachStoryTrack.current?.querySelector<HTMLElement>(`[data-coach-id="${coach.id}"]`);
                  scrollTarget?.scrollIntoView({
                    behavior: prefersReducedMotion ? "instant" : "smooth",
                    block: "center",
                  });
                }}
              >
                <span className="coach-roster-index">{String(index + 1).padStart(2, "0")}</span>
                <span className="coach-roster-name">{coach.name}</span>
                <span className="coach-roster-sport">{coach.sport}</span>
              </button>
            ))}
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

        <section id="tournaments" className="homepage-calendar scroll-mt-28">
          <div className="home-section-heading calendar-heading">
            <div>
              <p className="home-section-kicker"><span />The season ahead</p>
              <h2 className="font-headline-lg text-headline-lg">ON THE CALENDAR</h2>
            </div>
            {hasAdditionalFixtures ? (
              <button
                type="button"
                aria-expanded={scheduleOpen}
                aria-controls="fixture-list"
                onClick={() => setScheduleOpen((open) => !open)}
                className="schedule-toggle"
              >
                {scheduleOpen ? "Show next three" : "View full schedule"}
                <Icon className="schedule-toggle-icon">arrow_forward</Icon>
              </button>
            ) : null}
          </div>
          <div className="fixture-intro">
            <span>{scheduleOpen ? "FULL FIXTURE LIST" : "COMING UP NEXT"}</span>
            <span>
              {scheduleOpen
                ? `${fullSchedule.length} ${fullSchedule.length === 1 ? "fixture" : "fixtures"}`
                : `${tournaments.length} upcoming ${tournaments.length === 1 ? "event" : "events"}`}
            </span>
          </div>
          <ol id="fixture-list" className="fixture-list" data-testid="tournament-list" aria-live="polite">
            {fullSchedule.map((tournament, index) => {
              const isExtra = index >= featuredTournaments.length;
              const isCollapsed = isExtra && !scheduleOpen;
              const phase = getTournamentPhase(tournament, today);
              const isFeatured = index === 0 && phase !== "completed";
              return (
                <li
                  key={tournament.tournament_id}
                  className={`fixture-row${isFeatured ? " fixture-row-featured" : ""}${isExtra ? " fixture-row-extra" : ""}${isCollapsed ? " is-collapsed" : ""}`}
                  style={{ "--fixture-order": index } as React.CSSProperties}
                  aria-hidden={isCollapsed || undefined}
                  inert={isCollapsed}
                >
                  <time className="fixture-date" dateTime={tournament.start_date}>
                    <strong>{formatDayNumber(tournament.start_date)}</strong>
                    <span>{formatDate(tournament.start_date, { month: "short", day: undefined })}</span>
                  </time>
                  <span className="fixture-sport-mark"><FixtureGlyph sport={tournament.sport_name} /></span>
                  <div className="fixture-details">
                    <div className="fixture-meta">
                      {isFeatured ? <span className="fixture-next-label">NEXT FIXTURE</span> : null}
                      <span className="fixture-sport">{tournament.sport_name}</span>
                    </div>
                    <h3>{tournament.tournament_name}</h3>
                    <p>
                      {tournament.venue} <span aria-hidden="true">/</span> Squad entry ₹{tournament.entry_fee}
                      {scheduleOpen && phase === "completed" ? <span className="fixture-phase">Completed</span> : null}
                    </p>
                  </div>
                  <a
                    className="fixture-register"
                    href={user ? "/tournaments" : "#login"}
                    onClick={!user ? openLogin : undefined}
                  >
                    View event <Icon>arrow_outward</Icon>
                  </a>
                </li>
              );
            })}
            {!tournaments.length ? (
              <li className="fixture-empty">
                <p>There are no upcoming tournaments on the calendar yet.</p>
                <Link to="/tournaments">Explore all tournaments <Icon>arrow_forward</Icon></Link>
              </li>
            ) : null}
          </ol>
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

      <footer ref={homepageFooter} className="homepage-footer">
        <div className="homepage-footer-inner">
          <div className="homepage-footer-top">
            <a href="#home" className="homepage-footer-brand" aria-label="Back to top">
              <strong>SPORTS CLUB</strong>
              <span>Est. 1998 · Mumbai</span>
            </a>
            <div className="homepage-footer-navs">
              <nav aria-label="Explore">
                <h2>Explore</h2>
                <a href="#sports">Sports</a>
                <a href="#memberships">Memberships</a>
                <a href="#coaches">Coaches</a>
                <a href="#tournaments">Tournaments</a>
              </nav>
              <nav aria-label="Account">
                <h2>Account</h2>
                {user ? <Link to="/dashboard">Dashboard</Link> : <><Link to="/login">Sign in</Link><Link to="/signup">Create account</Link></>}
              </nav>
            </div>
          </div>
          <div className="homepage-footer-runway">
            <FooterBike />
          </div>
          <div className="homepage-footer-bottom">
            <p>© 2026 Sports Club, Mumbai</p>
            <span className="homepage-footer-credit">by suyash</span>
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
