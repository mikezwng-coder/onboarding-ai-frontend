import { FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { signIn } from "../api/client";
import { Layout } from "../components/Layout";
import {
  OPEN_SIGNIN_MODAL_EVENT,
  SESSION_CHANGED_EVENT,
  USER_ID_STORAGE_KEY,
  readStoredUserId,
} from "../constants";

export function HomePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [storedUserId, setStoredUserId] = useState<string | null>(() => readStoredUserId());
  const [signInOpen, setSignInOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [incompleteProfileUserId, setIncompleteProfileUserId] = useState<number | null>(null);

  function openSignInModal() {
    setError(null);
    setIncompleteProfileUserId(null);
    setEmail("");
    setPassword("");
    setSignInOpen(true);
  }

  useEffect(() => {
    function syncSession() {
      setStoredUserId(readStoredUserId());
    }
    syncSession();
    window.addEventListener(SESSION_CHANGED_EVENT, syncSession);
    return () => window.removeEventListener(SESSION_CHANGED_EVENT, syncSession);
  }, []);

  useEffect(() => {
    window.addEventListener(OPEN_SIGNIN_MODAL_EVENT, openSignInModal);
    return () => window.removeEventListener(OPEN_SIGNIN_MODAL_EVENT, openSignInModal);
  }, []);

  useEffect(() => {
    if (new URLSearchParams(location.search).get("signin") !== "1") return;
    openSignInModal();
    navigate("/", { replace: true });
  }, [location.search, navigate]);

  useEffect(() => {
    if (!signInOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSignInOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [signInOpen]);

  async function onSubmitSignIn(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIncompleteProfileUserId(null);
    setLoading(true);
    try {
      const user = await signIn({ email: email.trim(), password });
      localStorage.setItem(USER_ID_STORAGE_KEY, String(user.id));
      setStoredUserId(String(user.id));
      window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
      if (user.is_profile_complete) {
        setSignInOpen(false);
        navigate(`/articles/u/${user.id}`);
      } else {
        setIncompleteProfileUserId(user.id);
        setError(
          "Your profile is not complete yet. Add company and role before opening articles.",
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-xl text-center">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Role-based onboarding and{" "}
          <span className="text-gradient-brand">reading picks</span>
        </h1>
        <p className="page-lede mx-auto mt-4 max-w-md">
          Complete your profile with help from the assistant, then open articles matched to your role.
        </p>
        {!storedUserId && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={openSignInModal} className="btn-secondary min-w-[7.5rem]">
              Sign in
            </button>
            <Link to="/signup" className="btn-primary min-w-[7.5rem]">
              Create account
            </Link>
          </div>
        )}
      </div>

      {signInOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSignInOpen(false);
          }}
        >
          <div
            className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-lg sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-labelledby="signin-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="signin-title" className="font-display text-lg font-semibold text-slate-900">
                  Sign in
                </h2>
                <p className="mt-1 text-sm text-slate-500">Use the email and password for your account.</p>
              </div>
              <button
                type="button"
                onClick={() => setSignInOpen(false)}
                className="rounded-md p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={onSubmitSignIn} className="mt-6 space-y-4">
              <div>
                <label htmlFor="signin-email" className="label-field">
                  Email
                </label>
                <input
                  id="signin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="signin-password" className="label-field">
                  Password
                </label>
                <input
                  id="signin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field"
                />
              </div>
              {error && (
                <p className="rounded-md border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
                  {error}
                </p>
              )}
              {incompleteProfileUserId != null && (
                <p className="text-sm text-slate-600">
                  <Link
                    to={`/profile/${incompleteProfileUserId}`}
                    className="font-medium text-brand-600 hover:text-brand-700"
                    onClick={() => setSignInOpen(false)}
                  >
                    Open your profile
                  </Link>{" "}
                  to add company and role.
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button type="submit" disabled={loading} className="btn-primary flex-1 sm:flex-none">
                  {loading ? "Signing in…" : "Continue"}
                </button>
                <Link
                  to="/signup"
                  className="text-sm font-medium text-slate-600 hover:text-brand-600"
                  onClick={() => setSignInOpen(false)}
                >
                  Create an account
                </Link>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
