import { FormEvent, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../api/client";
import { Layout } from "../components/Layout";
import { USER_ID_STORAGE_KEY } from "../constants";

const MIN_PASSWORD_LEN = 8;

export function SignUpPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const submitLock = useRef(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitLock.current || loading) return;
    setError(null);

    const nameTrim = name.trim();
    const emailTrim = email.trim();
    if (!nameTrim) {
      setError("Please enter your name.");
      return;
    }
    if (!emailTrim) {
      setError("Please enter your email.");
      return;
    }
    if (password.length < MIN_PASSWORD_LEN) {
      setError(`Password must be at least ${MIN_PASSWORD_LEN} characters.`);
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    submitLock.current = true;
    setLoading(true);
    try {
      const user = await signup({
        name: nameTrim,
        email: emailTrim,
        password,
      });
      localStorage.setItem(USER_ID_STORAGE_KEY, String(user.id));
      navigate(`/profile/${user.id}`);
    } catch (err) {
      const msg =
        err instanceof TypeError
          ? "Could not reach the server. Start the API (e.g. uvicorn on port 8000) and use npm run dev so /api is proxied."
          : err instanceof Error
            ? err.message
            : "Could not create account";
      setError(msg);
    } finally {
      setLoading(false);
      submitLock.current = false;
    }
  }

  return (
    <Layout>
      <div className="page-shell">
        <div className="mx-auto max-w-md rounded-lg border border-slate-200 bg-gradient-to-b from-white to-slate-50/80 p-6 shadow-sm sm:p-8">
          <h1 className="font-display text-xl font-semibold text-slate-900">Create account</h1>
          <p className="page-lede mt-2">Use an email you can access for sign-in.</p>

          <form noValidate onSubmit={onSubmit} className="mt-8 space-y-5">
            <div>
              <label className="label-field" htmlFor="name">
                Full name
              </label>
              <input
                id="name"
                className="input-field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>
            <div>
              <label className="label-field" htmlFor="email">
                Work email
              </label>
              <input
                id="email"
                type="email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
              <div>
                <label className="label-field" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  className="input-field"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div>
                <label className="label-field" htmlFor="confirmPassword">
                  Confirm
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  className="input-field"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
            <p className="-mt-1 text-xs text-slate-500">At least {MIN_PASSWORD_LEN} characters.</p>

            {error && (
              <p className="rounded-md border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
                {error}
              </p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Creating…" : "Continue"}
            </button>
            <p className="text-center text-sm text-slate-600">
              Already have an account?{" "}
              <Link to="/" className="font-medium text-brand-600 hover:text-brand-700">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </Layout>
  );
}
