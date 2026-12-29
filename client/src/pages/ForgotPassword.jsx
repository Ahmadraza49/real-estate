import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../lib/api";
import { AuthCard } from "../components/AuthParts";

export default function ForgotPassword() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [status, setStatus] = useState({ busy: false, sent: "", error: "" });

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ busy: true, sent: "", error: "" });
    try {
      const { message } = await api("/auth/forgot", { method: "POST", body: { email: email.trim() } });
      setStatus({ busy: false, sent: message, error: "" });
    } catch (err) {
      setStatus({ busy: false, sent: "", error: err.message });
    }
  };

  return (
    <AuthCard title="Forgot password" subtitle="Enter your account's email and we'll send you a link to choose a new password.">
      {status.sent ? (
        <div className="mt-8 space-y-6">
          <p className="text-emerald-400" role="status">{status.sent}</p>
          <p className="text-white/50 text-sm">The link works for 30 minutes. No email? Wait a minute, check spam, or try again.</p>
          <button className="btn-ghost w-full" onClick={() => setStatus({ busy: false, sent: "", error: "" })}>Send again</button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4 mt-8">
          <input
            className="input"
            type="email"
            name="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
          {status.error && <p className="text-red-400 text-sm" role="alert">{status.error}</p>}
          <button className="btn-gold w-full" disabled={status.busy}>{status.busy ? "Sending..." : "Send reset link"}</button>
        </form>
      )}
      <p className="text-white/50 text-sm mt-6 text-center">
        Remembered it?{" "}
        <Link to="/login" state={{ ...location.state, email: email.trim() }} className="text-gold hover:underline">Log in</Link>
      </p>
    </AuthCard>
  );
}
