import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

export default function Auth({ mode }) {
  const isLogin = mode === "login";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const user = await (isLogin ? login(form) : register(form));
      navigate(location.state?.from || (user.role === "admin" || user.role === "demo" ? "/admin" : "/properties"), { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center px-6 pt-24 pb-12 relative overflow-hidden">
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute w-[500px] h-[500px] rounded-full bg-gold/10 blur-[120px]"
      />
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative glass rounded-3xl p-8 md:p-10 w-full max-w-md"
      >
        <h1 className="font-display text-4xl">{isLogin ? "Welcome back" : "Create account"}</h1>
        <p className="text-white/50 mt-2">
          {isLogin ? "Log in to save favourites and manage enquiries." : "Join to save your favourite properties."}
        </p>

        <form onSubmit={submit} className="space-y-4 mt-8">
          {!isLogin && <input className="input" name="name" placeholder="Full name" value={form.name} onChange={change} required />}
          <input className="input" type="email" name="email" placeholder="Email" value={form.email} onChange={change} required />
          <input className="input" type="password" name="password" placeholder="Password (min 6 characters)" minLength={6} value={form.password} onChange={change} required />
          {error && <p className="text-red-400 text-sm" role="alert">{error}</p>}
          <button className="btn-gold w-full" disabled={busy}>
            {busy ? "Please wait..." : isLogin ? "Log in" : "Sign up"}
          </button>
        </form>

        <p className="text-white/50 text-sm mt-6 text-center">
          {isLogin ? "New here? " : "Already have an account? "}
          <Link to={isLogin ? "/register" : "/login"} state={location.state} className="text-gold hover:underline">
            {isLogin ? "Create an account" : "Log in"}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
