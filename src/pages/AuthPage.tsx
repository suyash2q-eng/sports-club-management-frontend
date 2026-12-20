import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/features/auth/AuthContext";
import { Icon } from "@/components/ui/Icon";
import { StandaloneHeader } from "@/components/StandaloneHeader";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { errorMessage } from "@/services";
import { env } from "@/config/env";

interface GoogleCredentialResponse {
  credential: string;
}

interface GooglePromptNotification {
  isDismissedMoment?: () => boolean;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: GoogleCredentialResponse) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: { theme: "outline"; size: "large"; shape: "pill"; width: number },
          ) => void;
          prompt: (callback?: (notification: GooglePromptNotification) => void) => void;
        };
      };
    };
  }
}

export default function AuthPage({ mode }: { mode: "login" | "signup" }) {
  const { login, signup, googleLogin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const isLogin = mode === "login";
  useDocumentTitle(isLogin ? "Sign in" : "Create account");

  const getDestination = useCallback(() => {
    const statePath = (
      location.state as { from?: { pathname?: string; search?: string } } | null
    )?.from;
    const queryPath = new URLSearchParams(location.search).get("next");
    const candidate = statePath
      ? `${statePath.pathname || ""}${statePath.search || ""}`
      : queryPath;
    return candidate?.startsWith("/") && !candidate.startsWith("//")
      ? candidate
      : "/dashboard";
  }, [location]);

  const submitGoogleCredential = useCallback(async (credential: string) => {
    setBusy(true);
    setError("");
    try {
      await googleLogin(credential);
      navigate(getDestination(), { replace: true });
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }, [getDestination, googleLogin, navigate]);

  useEffect(() => {
    const buttonHost = googleButtonRef.current;
    if (!isLogin || env.seedEnabled || !env.googleClientId || !buttonHost) return;
    let cancelled = false;

    const renderGoogleButton = () => {
      if (cancelled || !window.google || !googleButtonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: env.googleClientId,
        callback: ({ credential }) => void submitGoogleCredential(credential),
      });
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        width: Math.min(400, Math.max(240, Math.floor(buttonHost.clientWidth))),
      });
      window.google.accounts.id.prompt((notification) => {
        if (!cancelled && notification.isDismissedMoment?.()) {
          setError("Google sign-in was cancelled. You can try again when ready.");
        }
      });
    };

    let script = document.querySelector<HTMLScriptElement>("script[data-google-identity]");
    if (!script) {
      script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.dataset.googleIdentity = "true";
      script.onerror = () => {
        script?.remove();
        if (!cancelled) setError("Google sign-in could not load. Check your connection and try again.");
      };
      document.head.appendChild(script);
    }
    if (window.google) {
      queueMicrotask(renderGoogleButton);
    } else {
      script.addEventListener("load", renderGoogleButton, { once: true });
    }

    return () => {
      cancelled = true;
    };
  }, [isLogin, submitGoogleCredential]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      if (isLogin) {
        await login({
          username: String(form.get("username") || ""),
          password: String(form.get("password") || ""),
        });
      } else {
        const password = String(form.get("password") || "");
        if (password !== String(form.get("confirm") || ""))
          throw new Error("Passwords do not match.");
        await signup({
          username: String(form.get("username") || ""),
          email: String(form.get("email") || ""),
          name: String(form.get("name") || ""),
          password,
        });
      }
      navigate(getDestination(), { replace: true });
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  const params = new URLSearchParams(location.search);
  const nextQuery = params.get("next")
    ? `?next=${encodeURIComponent(params.get("next") || "")}`
    : "";
  const inputClass =
    "w-full rounded-xl border border-outline-variant/70 bg-surface-container-low py-3 pl-11 pr-4 font-body-md text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:bg-surface-container-lowest focus:outline-none focus:ring-[3px] focus:ring-primary/15";
  const asideTitle = isLogin
    ? "Welcome back to the Matchday FC club hub."
    : "Join Matchday FC and find your sport.";
  const asideCopy = isLogin
    ? "Sign in to view your upcoming training sessions, membership status, payments, and tournament updates."
    : "Create your member account to follow training sessions, register for tournaments, and track club activity.";

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body-lg text-body-lg antialiased selection:bg-primary selection:text-on-primary">
      <StandaloneHeader
        actions={
          <>
            <Link className="standalone-action-link standalone-home-link" to="/">
              <Icon name="arrow_back" className="text-base" />
              Home
            </Link>
            <Link
              className="standalone-action-link standalone-action-primary"
              to={`/${isLogin ? "signup" : "login"}${nextQuery}`}
            >
              {isLogin ? "Join now" : "Sign in"}
            </Link>
          </>
        }
      />

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-10 md:px-8">
        <section className="relative w-full overflow-hidden rounded-xl bg-inverse-surface p-6 text-inverse-on-surface shadow-sm md:p-10">
          <svg
            className="pointer-events-none absolute left-0 top-0 h-full w-2/3 opacity-15"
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
              cx="240"
              cy="280"
              r="180"
              stroke="rgb(var(--sc-inverse-primary))"
              strokeWidth="1.5"
            />
            <circle cx="240" cy="280" r="260" stroke="rgb(var(--sc-inverse-primary))" />
          </svg>
          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <span className="inline-flex items-center gap-2.5 rounded-full bg-inverse-on-surface/10 px-4 py-1.5">
                <span className="h-2 w-2 rounded-full bg-tertiary-fixed-dim" />
                <span className="font-label-md text-label-md tracking-widest">
                  EST. 1998 · MUMBAI
                </span>
              </span>
              <h2 className="font-headline-lg text-headline-lg tracking-tight">
                {asideTitle}
              </h2>
              <p className="max-w-lg font-body-lg text-body-lg text-surface-variant">
                {asideCopy}
              </p>
              <div className="grid gap-3 pt-2 sm:grid-cols-3">
                {[
                  ["CLUB PROGRAMMES", "Sports and facilities"],
                  ["TRAINING", "Sessions and coaching"],
                  ["MEMBERSHIP", "Plans and competitions"],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-inverse-on-surface/10 p-3.5">
                    <p className="font-label-sm text-label-sm text-inverse-primary">
                      {label}
                    </p>
                    <p className="mt-1 font-body-md text-body-md">{value}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="space-y-5 rounded-xl bg-surface-container-lowest p-6 text-on-surface shadow-sm md:p-8">
                <nav
                  className="inline-flex items-center gap-1 rounded-full bg-surface-container p-1"
                  aria-label="Authentication mode"
                >
                  <Link
                    className={`rounded-full px-4 py-2 font-label-md text-label-md font-semibold transition-colors ${isLogin ? "bg-inverse-surface text-inverse-on-surface" : "text-on-surface-variant hover:text-on-surface"}`}
                    to={`/login${nextQuery}`}
                  >
                    Sign in
                  </Link>
                  <Link
                    className={`rounded-full px-4 py-2 font-label-md text-label-md font-semibold transition-colors ${!isLogin ? "bg-inverse-surface text-inverse-on-surface" : "text-on-surface-variant hover:text-on-surface"}`}
                    to={`/signup${nextQuery}`}
                  >
                    Create account
                  </Link>
                </nav>
                <div>
                  <h1 className="font-headline-md text-headline-md">
                    {isLogin ? "Sign in" : "Create member account"}
                  </h1>
                  <p className="mt-1 font-body-md text-body-md text-on-surface-variant">
                    {isLogin
                      ? "Access your sports club account."
                      : "Create a member account to follow your club activity."}
                  </p>
                </div>
                {!isLogin ? (
                  <div className="flex items-start gap-2 rounded-lg bg-surface-container-low px-4 py-2.5 font-body-md text-body-md text-on-surface-variant">
                    <Icon name="info" className="mt-0.5 text-lg text-primary" />
                    <span>
                      New accounts are member accounts. Staff access is managed
                      by club administrators.
                    </span>
                  </div>
                ) : null}
                {error ? (
                  <div
                    className="flex items-start gap-2.5 rounded-lg bg-error-container p-3.5 font-body-md text-body-md text-on-error-container"
                    role="alert"
                  >
                    <Icon name="error" className="mt-0.5 text-lg" />
                    <span>{error}</span>
                  </div>
                ) : null}
                <form
                  className="space-y-4"
                  onSubmit={(event) => void submit(event)}
                >
                  {isLogin && !env.seedEnabled ? (
                    <div className="space-y-3" aria-busy={busy}>
                      {env.googleClientId ? (
                        <div
                          ref={googleButtonRef}
                          className={`flex min-h-11 justify-center ${busy ? "pointer-events-none opacity-60" : ""}`}
                          role="group"
                          aria-label="Continue with Google"
                        />
                      ) : (
                        <p className="rounded-lg bg-surface-container-low px-4 py-3 font-body-md text-body-md text-on-surface-variant">
                          Google sign-in will appear after the client ID is configured.
                        </p>
                      )}
                      {busy ? (
                        <p role="status" aria-live="polite" className="text-center font-body-md text-body-md text-on-surface-variant">
                          Signing you in…
                        </p>
                      ) : null}
                      <div className="flex items-center gap-3 text-center font-label-sm text-label-sm text-on-surface-variant" aria-hidden="true">
                        <span className="h-px flex-1 bg-outline-variant/50" />
                        <span>or sign in with your account</span>
                        <span className="h-px flex-1 bg-outline-variant/50" />
                      </div>
                    </div>
                  ) : null}
                  {!isLogin ? (
                    <>
                      <label className="block space-y-1.5">
                        <span className="font-label-md text-label-md uppercase">
                          Name
                        </span>
                        <span className="relative block">
                          <Icon
                            name="person"
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-outline"
                          />
                          <input
                            className={inputClass}
                            name="name"
                            placeholder="Your full name"
                            autoComplete="name"
                            required
                          />
                        </span>
                      </label>
                      <label className="block space-y-1.5">
                        <span className="font-label-md text-label-md uppercase">
                          Email
                        </span>
                        <span className="relative block">
                          <Icon
                            name="mail"
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-outline"
                          />
                          <input
                            className={inputClass}
                            name="email"
                            type="email"
                            spellCheck={false}
                            placeholder="you@domain.com"
                            autoComplete="email"
                            required
                          />
                        </span>
                      </label>
                    </>
                  ) : null}
                  <label className="block space-y-1.5">
                    <span className="font-label-md text-label-md uppercase">
                      Username
                    </span>
                    <span className="relative block">
                      <Icon
                        name="person"
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-outline"
                      />
                      <input
                        className={inputClass}
                        name="username"
                        spellCheck={false}
                        placeholder="Enter your username"
                        autoComplete="username"
                        minLength={isLogin ? undefined : 3}
                        required
                      />
                    </span>
                  </label>
                  <label className="block space-y-1.5">
                    <span className="font-label-md text-label-md uppercase">
                      Password
                    </span>
                    <span className="relative block">
                      <Icon
                        name="lock"
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-outline"
                      />
                      <input
                        className={`${inputClass} pr-12`}
                        name="password"
                        placeholder={
                          isLogin
                            ? "Enter your password"
                            : "At least 8 characters"
                        }
                        type={showPassword ? "text" : "password"}
                        autoComplete={
                          isLogin ? "current-password" : "new-password"
                        }
                        minLength={isLogin ? undefined : 8}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((show) => !show)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-outline hover:text-on-surface"
                      >
                        <Icon
                          name={showPassword ? "visibility_off" : "visibility"}
                          className="text-lg"
                        />
                      </button>
                    </span>
                  </label>
                  {!isLogin ? (
                    <label className="block space-y-1.5">
                      <span className="font-label-md text-label-md uppercase">
                        Confirm password
                      </span>
                      <span className="relative block">
                        <Icon
                          name="verified_user"
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-outline"
                        />
                        <input
                          className={inputClass}
                          name="confirm"
                          placeholder="Repeat your password"
                          type="password"
                          autoComplete="new-password"
                          required
                        />
                      </span>
                    </label>
                  ) : null}
                  <button
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 font-label-md text-label-md font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
                    disabled={busy}
                  >
                    {busy ? "Working…" : isLogin ? "Sign in" : "Create account"}
                    <Icon name="arrow_forward" className="text-base" />
                  </button>
                </form>
                {isLogin && env.seedEnabled ? (
                  <p className="border-t border-outline-variant/30 pt-4 text-center font-body-md text-body-md text-on-surface-variant">
                    Demo access: <strong>staff</strong> /{" "}
                    <strong>member</strong> · password{" "}
                    <strong>matchday123</strong>
                  </p>
                ) : null}
                <p className="border-t border-outline-variant/30 pt-4 text-center font-body-md text-body-md text-on-surface-variant">
                  {isLogin ? (
                    <>
                      New member?{" "}
                      <Link
                        className="font-semibold text-primary hover:underline"
                        to={`/signup${nextQuery}`}
                      >
                        Create an account
                      </Link>
                    </>
                  ) : (
                    <>
                      Already have an account?{" "}
                      <Link
                        className="font-semibold text-primary hover:underline"
                        to={`/login${nextQuery}`}
                      >
                        Back to sign in
                      </Link>
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="mx-auto w-full max-w-6xl px-4 pb-6 text-center font-body-md text-body-md text-on-surface-variant md:px-8">
        © 2025 SPORTS CLUB · Matchday Editorial
      </footer>
    </div>
  );
}
