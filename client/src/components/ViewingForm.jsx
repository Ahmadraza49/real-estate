import { useState } from "react";
import { FaCalendarCheck } from "react-icons/fa";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import FormStatus from "./FormStatus";

const TIMES = ["Morning (9-12)", "Afternoon (12-4)", "Evening (4-7)"];
const METHODS = [
  ["phone", "Call"],
  ["whatsapp", "WhatsApp"],
  ["email", "Email"],
];

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export default function ViewingForm({ propertyId, propertyTitle }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    viewingDate: "",
    viewingTime: TIMES[0],
    contactMethod: "phone",
    message: "",
  });
  const [status, setStatus] = useState({ state: "idle", text: "" });
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ state: "sending", text: "" });
    try {
      const res = await api("/inquiries", {
        method: "POST",
        body: {
          ...form,
          kind: "viewing",
          property: propertyId,
          message: `Viewing request for "${propertyTitle}". ${form.message}`.trim(),
        },
      });
      setStatus({ state: "success", text: res.message });
      setForm((f) => ({ ...f, phone: "", viewingDate: "", message: "" }));
    } catch (err) {
      setStatus({ state: "error", text: err.message });
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <input className="input" name="name" placeholder="Your name" value={form.name} onChange={change} required />
      <input className="input" type="email" name="email" placeholder="Email" value={form.email} onChange={change} required />
      <input className="input" name="phone" placeholder="Phone / WhatsApp" value={form.phone} onChange={change} required />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-white/50 mb-1 block">Preferred date</label>
          <input className="input" type="date" name="viewingDate" min={today()} value={form.viewingDate} onChange={change} required />
        </div>
        <div>
          <label className="text-xs text-white/50 mb-1 block">Time</label>
          <select className="input" name="viewingTime" value={form.viewingTime} onChange={change}>
            {TIMES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div>
        <p className="text-xs text-white/50 mb-2">Contact me by</p>
        <div className="flex gap-2">
          {METHODS.map(([v, label]) => (
            <button
              type="button"
              key={v}
              onClick={() => setForm({ ...form, contactMethod: v })}
              className={`flex-1 py-2 rounded-full text-sm border transition ${
                form.contactMethod === v ? "bg-gold text-black border-gold" : "border-white/15 hover:border-gold"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <textarea className="input" name="message" rows="2" placeholder="Anything we should know? (optional)" value={form.message} onChange={change} />
      <button className="btn-gold w-full" disabled={status.state === "sending"}>
        <FaCalendarCheck /> {status.state === "sending" ? "Sending..." : "Book viewing"}
      </button>
      <FormStatus status={status} />
    </form>
  );
}
