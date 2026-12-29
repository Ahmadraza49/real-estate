import { useState } from "react";
import { motion } from "framer-motion";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export function AuthCard({ title, subtitle, children }) {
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
        <h1 className="font-display text-4xl">{title}</h1>
        <p className="text-white/50 mt-2">{subtitle}</p>
        {children}
      </motion.div>
    </div>
  );
}

export function PasswordInput({ name = "password", placeholder, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        className="input !pr-12"
        type={show ? "text" : "password"}
        name={name}
        placeholder={placeholder}
        minLength={6}
        maxLength={128}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-gold"
      >
        {show ? <FaEyeSlash /> : <FaEye />}
      </button>
    </div>
  );
}
