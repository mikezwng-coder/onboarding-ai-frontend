import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { getUser } from "../api/client";
import { SESSION_CHANGED_EVENT, USER_ID_STORAGE_KEY, readStoredUserId } from "../constants";

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 9l6 6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Same asset as `<link rel="icon" href="/favicon.svg" />` — tab icon and nav stay in sync. */
const BRAND_ICON_SRC = `${import.meta.env.BASE_URL}favicon.svg`;

function RecommendationsUserMenu({ userId }: { userId: number }) {
  const [open, setOpen] = useState(false);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [profileReady, setProfileReady] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    setProfileReady(false);
    getUser(userId)
      .then((u) => {
        if (!cancelled) setDisplayName(u.name);
      })
      .catch(() => {
        if (!cancelled) setDisplayName(null);
      })
      .finally(() => {
        if (!cancelled) setProfileReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    if (!open) return;
    function onDocMouseDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function logout() {
    localStorage.removeItem(USER_ID_STORAGE_KEY);
    setOpen(false);
    window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
    navigate("/");
  }

  const menuId = "articles-user-menu";
  const label = displayName?.trim() || "Account";
  const avatarLetters = displayName?.trim() ? initialsFromName(displayName) : "?";

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        className="group flex max-w-[14rem] items-center gap-2 rounded-full border border-slate-200/90 bg-white py-1 pl-1 pr-2.5 shadow-sm ring-1 ring-slate-900/[0.03] transition hover:border-slate-300 hover:bg-slate-50/90 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30 focus-visible:ring-offset-2 sm:max-w-[16rem] sm:pr-3"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-700 text-xs font-semibold text-white"
          aria-hidden
        >
          {!profileReady ? (
            <span className="h-3.5 w-3.5 animate-pulse rounded-full bg-white/35" />
          ) : (
            avatarLetters
          )}
        </span>
        <span className="min-w-0 flex-1 truncate text-left text-sm font-semibold leading-tight text-slate-900">
          {label}
        </span>
        <ChevronDown
          className={`shrink-0 text-slate-400 transition group-hover:text-slate-600 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-50 mt-2 w-[min(100vw-2rem,15rem)] origin-top-right overflow-hidden rounded-xl border border-slate-200/90 bg-white py-1 shadow-xl shadow-slate-900/10 ring-1 ring-slate-900/5"
        >
          <div className="border-b border-slate-100 px-3 py-2.5">
            <p className="truncate text-xs font-medium text-slate-500">Account</p>
            <p className="truncate text-sm font-semibold text-slate-900">{label}</p>
          </div>
          <Link
            role="menuitem"
            to={`/profile/${userId}`}
            className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50"
            onClick={() => setOpen(false)}
          >
            <svg className="h-4 w-4 shrink-0 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Profile settings
          </Link>
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-50"
            onClick={logout}
          >
            <svg className="h-4 w-4 shrink-0 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [storedUserId, setStoredUserId] = useState<string | null>(readStoredUserId);

  useEffect(() => {
    function syncSession() {
      setStoredUserId(readStoredUserId());
    }
    syncSession();
    window.addEventListener(SESSION_CHANGED_EVENT, syncSession);
    return () => window.removeEventListener(SESSION_CHANGED_EVENT, syncSession);
  }, []);

  const storedUserIdNum = storedUserId ? Number(storedUserId) : NaN;
  const hasSignedInUser = Number.isFinite(storedUserIdNum) && storedUserIdNum > 0;

  const year = new Date().getFullYear();

  return (
    <div className="relative flex min-h-screen flex-col">
      <header className="app-header-shell">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-500/35 to-transparent" />
        <div className="relative mx-auto flex h-[3.75rem] max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-6">
            <Link
              to="/"
              className="group flex min-w-0 shrink items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 transition hover:bg-slate-50/90 sm:gap-3 sm:pl-1.5"
            >
              <span className="flex h-9 w-9 shrink-0 overflow-hidden rounded-xl shadow-md shadow-brand-900/15 ring-1 ring-slate-900/10 sm:h-10 sm:w-10">
                <img src={BRAND_ICON_SRC} alt="" width={40} height={40} className="h-full w-full object-cover" />
              </span>
              <span className="min-w-0 text-left">
                <span className="font-display block text-base font-semibold leading-tight tracking-tight text-slate-900 sm:text-[1.05rem]">
                  <span className="text-gradient-brand">OnboardAI</span>
                </span>
                <span className="mt-0.5 hidden text-[11px] font-medium leading-none text-slate-500 sm:block">
                  Onboarding &amp; reading picks
                </span>
              </span>
            </Link>
            <nav className="flex shrink-0 items-center gap-0.5" aria-label="Main">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `rounded-lg px-2.5 py-2 text-sm font-semibold transition sm:px-3 ${
                    isActive
                      ? "bg-slate-100/90 text-slate-900"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`
                }
              >
                Home
              </NavLink>
              <Link
                to={hasSignedInUser ? `/articles/u/${storedUserIdNum}` : "/?signin=1"}
                className={`rounded-lg px-2.5 py-2 text-sm font-semibold transition sm:px-3 ${
                  location.pathname.startsWith("/articles/")
                    ? "bg-slate-100/90 text-slate-900"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                Articles
              </Link>
            </nav>
          </div>
          {location.pathname !== "/signup" && (hasSignedInUser || location.pathname !== "/") && (
            <div className="flex h-full min-h-0 items-center gap-2 text-sm sm:gap-3">
              {hasSignedInUser ? (
                <RecommendationsUserMenu userId={storedUserIdNum} />
              ) : (
                <>
                  <Link
                    to="/?signin=1"
                    className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/signup"
                    className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>
      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 text-center sm:px-6 sm:py-5">
          <p className="mx-auto max-w-2xl text-xs leading-relaxed text-slate-500">
            <span className="font-display text-sm font-semibold tracking-tight">
              <span className="text-gradient-brand">OnboardAI</span>
            </span>
            <span className="text-slate-300"> · </span>
            <span>Profile-guided onboarding and role-matched articles.</span>
            <span className="text-slate-300"> · </span>
            <span className="text-slate-400">© {year} OnboardAI</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
