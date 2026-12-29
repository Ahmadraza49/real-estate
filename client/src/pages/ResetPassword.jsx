import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthCard, PasswordInput } from "../components/AuthParts";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return setError("The two passwords don't match.");
    setBusy(true);
    try {
      await resetPassword({ token, password: form.password });
      navigate("/properties", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  if (!token)
    return (
      <AuthCard title="Reset password" subtitle="This page needs the link from the reset email.">
        <Link to="/forgot-password" className="btn-gold w-full mt-8">Ask for a reset link</Link>
      </AuthCard>
    );

  return (
    <AuthCard title="Choose a new password" subtitle="After saving you'll be logged in, and other devices will be signed out.">
      <form onSubmit={submit} className="space-y-4 mt-8">
        <PasswordInput placeholder="New password (min 6 characters)" value={form.password} onChange={change} autoComplete="new-password" />
        <PasswordInput name="confirm" placeholder="Repeat new password" value={form.confirm} onChange={change} autoComplete="new-password" />
        {error && (
          <div className="text-red-400 text-sm" role="alert">
            <p>{error}</p>
            {/expired|invalid/i.test(error) && (
              <Link to="/forgot-password" className="text-gold hover:underline mt-2 inline-block">Send a new link</Link>
            )}
          </div>
        )}
        <button className="btn-gold w-full" disabled={busy}>{busy ? "Saving..." : "Save new password"}</button>
      </form>
    </AuthCard>
  );
}
