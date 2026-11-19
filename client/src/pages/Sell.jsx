import { useState } from "react";
import { FaHandHoldingUsd, FaCamera, FaUserTie } from "react-icons/fa";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Reveal } from "../components/ui";
import FormStatus from "../components/FormStatus";
import PhotoPicker from "../components/PhotoPicker";
import { TYPE_LABELS } from "../lib/format";

const steps = [
  { icon: FaHandHoldingUsd, title: "Tell us about it", text: "Share the basics of your property and your expected price." },
  { icon: FaUserTie, title: "We evaluate", text: "An agent reviews it and calls you within 24 hours with a valuation." },
  { icon: FaCamera, title: "We list & sell", text: "Professional photos, listing and verified buyers, all handled for you." },
];

export default function Sell() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    contactMethod: "phone",
    message: "",
    sell: { type: "house", city: "", address: "", price: "", area: "", bedrooms: "" },
  });
  const [photos, setPhotos] = useState([]);
  const [status, setStatus] = useState({ state: "idle", text: "" });

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const changeSell = (e) => setForm({ ...form, sell: { ...form.sell, [e.target.name]: e.target.value } });

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ state: "sending", text: "" });
    try {
      const res = await api("/inquiries", { method: "POST", body: { ...form, kind: "sell", images: photos } });
      setStatus({ state: "success", text: res.message });
      setPhotos([]);
      setForm((f) => ({ ...f, phone: "", message: "", sell: { ...f.sell, city: "", address: "", price: "", area: "", bedrooms: "" } }));
    } catch (err) {
      setStatus({ state: "error", text: err.message });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 pt-36 pb-12 min-h-screen">
      <Reveal>
        <span className="text-gold text-sm tracking-[0.3em] uppercase">For owners</span>
        <h1 className="font-display text-4xl md:text-6xl mt-3 max-w-3xl">
          Sell your property with <span className="gold-text">Aurum</span>
        </h1>
        <p className="text-white/50 mt-5 max-w-xl leading-7">
          Free valuation, professional marketing and serious buyers. Fill in the form and we'll get back to you.
        </p>
      </Reveal>

      <div className="grid lg:grid-cols-[1fr_1.2fr] gap-12 mt-14">
        <div className="space-y-5 content-start">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.1}>
              <div className="glass rounded-3xl p-6 flex gap-5">
                <Icon className="text-gold text-2xl shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold">{i + 1}. {title}</h3>
                  <p className="text-white/50 text-sm mt-1 leading-6">{text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <form onSubmit={submit} className="glass rounded-3xl p-6 md:p-8 space-y-4">
            <h2 className="font-display text-2xl">Property details</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <select className="input" name="type" value={form.sell.type} onChange={changeSell} aria-label="Property type">
                {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <input className="input" name="city" placeholder="City" value={form.sell.city} onChange={changeSell} required />
            </div>
            <input className="input" name="address" placeholder="Area / address" value={form.sell.address} onChange={changeSell} />
            <div className="grid grid-cols-3 gap-4">
              <input className="input" type="number" min="0" name="price" placeholder="Price (Rs)" value={form.sell.price} onChange={changeSell} />
              <input className="input" type="number" min="0" name="area" placeholder="Area (sq ft)" value={form.sell.area} onChange={changeSell} />
              <input className="input" type="number" min="0" name="bedrooms" placeholder="Bedrooms" value={form.sell.bedrooms} onChange={changeSell} />
            </div>

            <PhotoPicker photos={photos} onChange={setPhotos} />

            <h2 className="font-display text-2xl pt-2">Your details</h2>
            <input className="input" name="name" placeholder="Your name" value={form.name} onChange={change} required />
            <div className="grid sm:grid-cols-2 gap-4">
              <input className="input" type="email" name="email" placeholder="Email" value={form.email} onChange={change} required />
              <input className="input" name="phone" placeholder="Phone / WhatsApp" value={form.phone} onChange={change} required />
            </div>
            <textarea className="input" name="message" rows="3" placeholder="Anything else? (condition, documents, urgency...)" value={form.message} onChange={change} />
            <button className="btn-gold w-full" disabled={status.state === "sending"}>
              {status.state === "sending" ? "Sending..." : "Get a free valuation"}
            </button>
            <FormStatus status={status} />
          </form>
        </Reveal>
      </div>
    </div>
  );
}
