import { useEffect, useState, type FormEvent } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/features/auth/AuthContext";
import { useTheme, type ThemeMode } from "@/features/theme/ThemeContext";
import { ThemeToggle } from "@/components/ThemeToggle";

interface NavItem {
  to: string;
  label: string;
  icon: string;
  staffOnly?: boolean;
}

const primaryLinks: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: "bi-grid-1x2-fill" },
];
const directoryLinks: NavItem[] = [
  { to: "/members", label: "Members", icon: "bi-people-fill", staffOnly: true },
  { to: "/coaches", label: "Coaches", icon: "bi-person-badge-fill" },
  { to: "/staff", label: "Staff", icon: "bi-person-workspace", staffOnly: true },
];
const facilityLinks: NavItem[] = [
  { to: "/sports", label: "Sports", icon: "bi-dribbble" },
  { to: "/facilities", label: "Facilities", icon: "bi-building-fill" },
  { to: "/equipment", label: "Equipment", icon: "bi-tools" },
];
const scheduleLinks: NavItem[] = [
  {
    to: "/sessions",
    label: "Training Sessions",
    icon: "bi-calendar2-week-fill",
  },
  { to: "/attendance", label: "Attendance", icon: "bi-clipboard2-check-fill" },
];
const financeLinks: NavItem[] = [
  {
    to: "/memberships",
    label: "Memberships",
    icon: "bi-card-checklist",
    staffOnly: true,
  },
  { to: "/payments", label: "Payments", icon: "bi-cash-coin", staffOnly: true },
];
const competitionLinks: NavItem[] = [
  { to: "/tournaments", label: "Tournaments", icon: "bi-award-fill" },
  { to: "/registrations", label: "Registrations", icon: "bi-pencil-square" },
];

const titleByPath: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/members": "Members",
  "/coaches": "Coaches",
  "/staff": "Staff",
  "/sports": "Sports",
  "/facilities": "Facilities",
  "/equipment": "Equipment",
  "/sessions": "Training Sessions",
  "/attendance": "Attendance",
  "/memberships": "Memberships",
  "/payments": "Payments",
  "/tournaments": "Tournaments",
  "/registrations": "Registrations",
  "/access-denied": "Access denied",
};

const descriptionByPath: Record<string, string> = {
  "/dashboard": "Club overview and live operations",
  "/members": "Member directory, profiles and contact details",
  "/coaches": "Coach profiles, illustrative parameters and current club records",
  "/staff": "Club staff directory and roles",
  "/sports": "Sports programmes offered by the club",
  "/facilities": "Venues, pitches and facilities",
  "/equipment": "Equipment inventory and condition",
  "/sessions": "Training calendar and session planning",
  "/attendance": "Attendance records and participation",
  "/memberships": "Plans, subscriptions and renewals",
  "/payments": "Payments, receipts and revenue",
  "/tournaments": "Competitions and club events",
  "/registrations": "Tournament entries and registrations",
  "/access-denied": "This area is reserved for club staff",
};

function NavGroup({
  links,
  isStaff,
  onNavigate,
}: {
  links: NavItem[];
  isStaff: boolean;
  onNavigate: () => void;
}) {
  return (
    <>
      {links
        .filter((link) => !("staffOnly" in link) || !link.staffOnly || isStaff)
        .map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={onNavigate}
            aria-label={link.label}
            className={({ isActive }) =>
              `rail-link${isActive ? " active" : ""}`
            }
          >
            <i className={`bi ${link.icon}`} aria-hidden="true" />
            <span>{link.label}</span>
          </NavLink>
        ))}
    </>
  );
}

export function AppShell() {
  const { user, isStaff, logout } = useAuth();
  const { mode, setMode } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawer, setDrawer] = useState({
    open: false,
    locationKey: location.key,
  });
  const [desktopRailOpen, setDesktopRailOpen] = useState(false);
  const [settingsLocationKey, setSettingsLocationKey] = useState<string | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const drawerOpen = drawer.open && drawer.locationKey === location.key;
  const settingsOpen = settingsLocationKey === location.key;
  const title = titleByPath[location.pathname] || "Clubhouse";

  function setDrawerOpen(open: boolean) {
    setDrawer({ open, locationKey: location.key });
  }

  useEffect(() => {
    document.title = `${title} · Matchday FC`;
  }, [title]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape")
        setDrawer({ open: false, locationKey: location.key });
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [drawerOpen, location.key]);

  useEffect(() => {
    if (!settingsOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSettingsLocationKey(null);
    };
    const closeOnOutsidePointer = (event: PointerEvent) => {
      const menu = document.querySelector(".app-menu");
      if (menu && event.target instanceof Node && !menu.contains(event.target)) {
        setSettingsLocationKey(null);
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
    };
  }, [settingsOpen]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = search.trim();
    if (term) navigate(`/coaches?q=${encodeURIComponent(term)}`);
  }

  async function signOut() {
    await logout();
    navigate("/", { replace: true });
  }

  const groups: NavItem[][] = [
    primaryLinks,
    directoryLinks,
    facilityLinks,
    scheduleLinks,
    financeLinks,
    competitionLinks,
  ];

  return (
    <div className="app-shell">
      <a className="app-skip-link" href="#app-main">Skip to main content</a>
      <button
        type="button"
        className={`rail-backdrop${drawerOpen ? " is-open" : ""}`}
        aria-label="Close navigation"
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className={`rail${drawerOpen ? " is-open" : ""}${desktopRailOpen ? " is-expanded" : ""}`}
        aria-label="Main navigation"
      >
        <div className="rail-brand">
          <NavLink
            className="brand-badge text-decoration-none"
            to="/"
            aria-label="Club home"
          >
            <img
              className="brand-emblem"
              src="/images/bluelock-emblem.png"
              alt="Sports Club emblem"
            />
          </NavLink>
          <button
            type="button"
            className="btn-close btn-close-white ms-auto d-lg-none"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation"
          />
        </div>
        <button
          type="button"
          className="rail-toggle d-none d-lg-flex"
          aria-controls="app-navigation"
          aria-expanded={desktopRailOpen}
          aria-label={desktopRailOpen ? "Collapse navigation" : "Expand navigation"}
          title={desktopRailOpen ? "Collapse navigation" : "Expand navigation"}
          onClick={() => setDesktopRailOpen((open) => !open)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            {desktopRailOpen ? (
              <path d="m14 5-7 7 7 7M21 5v14" />
            ) : (
              <path d="m10 5 7 7-7 7M3 5v14" />
            )}
          </svg>
          <span>{desktopRailOpen ? "Collapse navigation" : "Expand navigation"}</span>
        </button>
        <nav id="app-navigation" className="rail-nav">
          {groups.map((links, index) => (
            <div className="contents" key={index}>
              {index > 0 ? (
                <div className="rail-sep" aria-hidden="true" />
              ) : null}
              <NavGroup
                links={links}
                isStaff={isStaff}
                onNavigate={() => setDrawerOpen(false)}
              />
            </div>
          ))}
        </nav>
        <div className="rail-foot">
          {isStaff ? (
            <a
              className="rail-link"
              href={import.meta.env.VITE_ADMIN_URL || "/admin/"}
              target="_blank"
              rel="noreferrer"
              aria-label="Admin panel"
            >
              <i className="bi bi-shield-lock-fill" aria-hidden="true" />
              <span>Admin Panel</span>
            </a>
          ) : (
            <NavLink
              className="rail-link"
              to="/"
              aria-label="Club home"
            >
              <i className="bi bi-house-fill" aria-hidden="true" />
              <span>Home</span>
            </NavLink>
          )}
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <button
            className="btn btn-icon d-lg-none"
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
          >
            <i className="bi bi-list" aria-hidden="true" />
          </button>
          <form className="topsearch" role="search" onSubmit={submitSearch}>
            <i className="bi bi-search" aria-hidden="true" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search coaches, sports, sessions…"
              aria-label="Search the club"
            />
          </form>

          <nav
            className="topnav d-none d-lg-flex"
            aria-label="Quick navigation"
          >
            <NavLink
              className={({ isActive }) =>
                `top-link${isActive && location.pathname === "/" ? " active" : ""}`
              }
              to="/"
            >
              Home
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `top-link${isActive ? " active" : ""}`
              }
              to="/dashboard"
            >
              Dashboard
            </NavLink>
            {isStaff ? (
              <NavLink
                className={({ isActive }) =>
                  `top-link${isActive ? " active" : ""}`
                }
                to="/members"
              >
                My Team
              </NavLink>
            ) : null}
            <NavLink
              className={({ isActive }) =>
                `top-link${isActive ? " active" : ""}`
              }
              to="/sessions"
            >
              Schedule
            </NavLink>
            {isStaff ? (
              <NavLink
                className={({ isActive }) =>
                  `top-link${isActive ? " active" : ""}`
                }
                to="/payments"
              >
                Finances
              </NavLink>
            ) : null}
          </nav>

          <div className="top-actions ms-auto">
            {isStaff ? (
              <a
                className="utility-btn utility-admin"
                href={import.meta.env.VITE_ADMIN_URL || "/admin/"}
                target="_blank"
                rel="noreferrer"
                title="Admin panel"
                aria-label="Admin panel"
              >
                <i className="bi bi-shield-lock" />
              </a>
            ) : null}
            <ThemeToggle className="utility-btn" />
            <div className="dropdown app-menu">
              <button
                className="utility-btn"
                type="button"
                aria-label="Settings"
                aria-expanded={settingsOpen}
                onClick={() =>
                  setSettingsLocationKey(settingsOpen ? null : location.key)
                }
              >
                <i className="bi bi-gear" aria-hidden="true" />
              </button>
              {settingsOpen ? (
                <div className="dropdown-menu dropdown-menu-end settings-menu show">
                  <div className="settings-head">
                    <span className="settings-title">Settings</span>
                    <span className="settings-sub">
                      Appearance &amp; account
                    </span>
                  </div>
                  <div className="settings-section">
                    <div className="settings-label">Appearance</div>
                    <div
                      className="theme-choice"
                      role="group"
                      aria-label="Theme"
                    >
                      {(["light", "dark", "system"] as ThemeMode[]).map(
                        (choice) => (
                          <button
                            key={choice}
                            type="button"
                            data-theme-choice={choice}
                            aria-pressed={mode === choice}
                            className={mode === choice ? "active" : ""}
                            onClick={() => setMode(choice)}
                          >
                            <i
                              className={`bi ${choice === "light" ? "bi-sun" : choice === "dark" ? "bi-moon-stars" : "bi-display"}`}
                              aria-hidden="true"
                            />
                            <span>
                              {choice[0].toUpperCase() + choice.slice(1)}
                            </span>
                          </button>
                        ),
                      )}
                    </div>
                    <p className="settings-hint">
                      System follows your device appearance.
                    </p>
                  </div>
                  {isStaff && import.meta.env.VITE_API_BROWSER_URL ? (
                    <a
                      className="dropdown-item settings-link"
                      href={import.meta.env.VITE_API_BROWSER_URL}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <i className="bi bi-braces" />
                      API browser
                    </a>
                  ) : null}
                  {isStaff ? (
                    <a
                      className="dropdown-item settings-link"
                      href={import.meta.env.VITE_ADMIN_URL || "/admin/"}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <i className="bi bi-shield-lock" />
                      Admin panel
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
            <span className="small me-2 d-none d-sm-inline">
              {user?.username}
            </span>
            <button
              className="utility-btn"
              type="button"
              aria-label="Sign out"
              onClick={() => void signOut()}
            >
              <i className="bi bi-box-arrow-right" aria-hidden="true" />
            </button>
          </div>
        </header>

        <main id="app-main" tabIndex={-1} className="content">
          <div className="page-head">
            <div>
              <h1 className="page-title">{title}</h1>
              <p className="page-sub">
                {descriptionByPath[location.pathname] ||
                  "Matchday FC club operations"}
              </p>
            </div>
          </div>
          <div key={location.pathname} className="app-route-view">
            <Outlet />
          </div>
        </main>
        <footer className="footer-bar">
          Matchday FC · Sports Club Management · React + DRF
        </footer>
      </div>
    </div>
  );
}
