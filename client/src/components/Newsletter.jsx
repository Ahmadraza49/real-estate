import { useState } from "react";
import { FaPaperPlane } from "react-icons/fa";
import { api } from "../lib/api";
import FormStatus from "./FormStatus";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ state: "idle", text: "" });

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ state: "sending", text: "" });
    try {
      const res = await api("/newsletter", { method: "POST", body: { email } });
      setStatus({ state: "success", text: res.message });
      setEmail("");
    } catch (err) {
      setStatus({ state: "error", text: err.message });
    }
  };

  return (
    <div>
      <h4 className="font-semibold mb-4">Newsletter</h4>
      <p className="text-white/50 text-sm mb-4">New listings and market news, straight to your inbox.</p>
      <form onSubmit={submit} className="flex gap-2">
        <input
          className="input !py-2.5"
          type="email"
          placeholder="Your email"
          aria-label="Email for newsletter"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button className="btn-gold !px-4" aria-label="Subscribe" disabled={status.state === "sending"}>
          <FaPaperPlane />
        </button>
      </form>
      <div className="mt-2"><FormStatus status={status} /></div>
    </div>
  );
}
