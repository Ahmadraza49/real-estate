import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaPaperPlane } from "react-icons/fa";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function InquiryForm({ propertyId, defaultMessage = "" }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    message: defaultMessage,
  });
  const [status, setStatus] = useState({ state: "idle", text: "" });

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ state: "sending", text: "" });
    try {
      const res = await api("/inquiries", { method: "POST", body: { ...form, property: propertyId } });
      setStatus({ state: "success", text: res.message });
      setForm((f) => ({ ...f, phone: "", message: "" }));
    } catch (err) {
      setStatus({ state: "error", text: err.message });
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <input className="input" name="name" placeholder="Your name" value={form.name} onChange={change} required />
      <input className="input" type="email" name="email" placeholder="Email" value={form.email} onChange={change} required />
      <input className="input" name="phone" placeholder="Phone (optional)" value={form.phone} onChange={change} />
      <textarea className="input" name="message" rows="4" placeholder="Your message" value={form.message} onChange={change} required />
      <button className="btn-gold w-full" disabled={status.state === "sending"}>
        <FaPaperPlane /> {status.state === "sending" ? "Sending..." : "Send enquiry"}
      </button>
      <AnimatePresence>
        {status.text && (
          <motion.p
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={status.state === "success" ? "text-emerald-400 text-sm" : "text-red-400 text-sm"}
            role="status"
          >
            {status.text}
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  );
}
