import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { SiteHeader } from "../components/SiteHeader.jsx";
import { useAuth } from "../context/AuthContext.jsx";

function safeNext(value) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

export function LoginPage() {
  return <AccountPage mode="login" />;
}

export function SignupPage() {
  return <AccountPage mode="signup" />;
}

function AccountPage({ mode }) {
  const signup = mode === "signup";
  const { user, ready, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const next = safeNext(new URLSearchParams(location.search).get("next"));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (!ready) return <main className="status">Loading…</main>;
  if (user) return <Navigate to={next} replace />;

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      if (signup) await register({ name, email, password });
      else await login({ email, password });
      navigate(next, { replace: true });
    } catch (err) {
      setError(err.status === 404
        ? "The account service is not running. Start the backend and try again."
        : err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="auth-page">
        <h1>{signup ? "Sign up" : "Log in"}</h1>
        {location.state?.message && <p className="help-lead">{location.state.message}</p>}
        <form className="auth-form" onSubmit={onSubmit}>
          {signup && (
            <label>
              Name
              <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required minLength={2} />
            </label>
          )}
          <label>
            Email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={signup ? "new-password" : "current-password"} required minLength={8} />
          </label>
          {signup && <p className="muted">Use at least 8 characters, including a letter and a number.</p>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button type="submit" className="reserve" disabled={pending}>{pending ? "Please wait…" : "Continue"}</button>
        </form>
        <p className="auth-switch">
          {signup ? "Already have an account?" : "New to Airbnb?"}{" "}
          <Link to={signup ? "/login" : "/signup"}>{signup ? "Log in" : "Sign up"}</Link>
        </p>
      </main>
    </>
  );
}
