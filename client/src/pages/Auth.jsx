import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthCard, PasswordInput } from "../components/AuthParts";
import { usePasswordReset } from "../lib/authOptions";

export default function Auth({ mode }) {
  const isLogin = mode === "login";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // the email typed on the other page comes along, so switching between log in / sign up keeps it
  const [form, setForm] = useState({ name: "", email: location.state?.email || "", password: "" });
  const [error, setError] = useState(null); // { text, status }
  const [busy, setBusy] = useState(false);
  const canReset = usePasswordReset();

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const body = { ...form, email: form.email.trim(), name: form.name.trim() };
      const user = await (isLogin ? login(body) : register(body));
      const staff = user.role === "admin" || user.role === "demo";
      navigate(location.state?.from || (staff ? "/admin" : "/properties"), { replace: true });
    } catch (err) {
      setError({ text: err.message, status: err.status });
      setBusy(false);
    }
  };

  // keep "where to go after login" and the typed email when moving to another auth page
  const carry = { ...location.state, email: form.email.trim() };

  return (
    <AuthCard
      title={isLogin ? "Welcome back" : "Create account"}
      subtitle={isLogin ? "Log in to save favourites and manage enquiries." : "Join to save your favourite properties."}
    >
      <form onSubmit={submit} className="space-y-4 mt-8">
        {!isLogin && (
          <input className="input" name="name" placeholder="Full name" value={form.name} onChange={change} autoComplete="name" maxLength={100} required />
        )}
        <input className="input" type="email" name="email" placeholder="Email" value={form.email} onChange={change} autoComplete="email" required />
        <PasswordInput
          placeholder={isLogin ? "Password" : "Password (min 6 characters)"}
          value={form.password}
          onChange={change}
          autoComplete={isLogin ? "current-password" : "new-password"}
        />

        {isLogin && canReset && (
          <div className="text-right -mt-1">
            <Link to="/forgot-password" state={carry} className="text-sm text-white/50 hover:text-gold">
              Forgot password?
            </Link>
          </div>
        )}

        {error && (
          <div className="text-red-400 text-sm" role="alert">
            <p>{error.text}</p>
            {/* signing up with an email that already has an account: offer the two ways forward */}
            {!isLogin && error.status === 409 && (
              <p className="mt-2 text-white/70">
                Is this you?{" "}
                <Link to="/login" state={carry} className="text-gold hover:underline">Log in instead</Link>
                {canReset && (
                  <>
                    {" "}or{" "}
                    <Link to="/forgot-password" state={carry} className="text-gold hover:underline">reset your password</Link>
                  </>
                )}
                .
              </p>
            )}
            {isLogin && canReset && error.status === 401 && (
              <p className="mt-2 text-white/70">
                Forgot it?{" "}
                <Link to="/forgot-password" state={carry} className="text-gold hover:underline">Reset your password</Link>.
              </p>
            )}
          </div>
        )}

        <button className="btn-gold w-full" disabled={busy}>
          {busy ? "Please wait..." : isLogin ? "Log in" : "Sign up"}
        </button>
      </form>

      <p className="text-white/50 text-sm mt-6 text-center">
        {isLogin ? "New here? " : "Already have an account? "}
        <Link to={isLogin ? "/register" : "/login"} state={carry} className="text-gold hover:underline">
          {isLogin ? "Create an account" : "Log in"}
        </Link>
      </p>
    </AuthCard>
  );
}
