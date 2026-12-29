import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FaPlus, FaEdit, FaTrash, FaTimes, FaCheck } from "react-icons/fa";
import { api } from "../lib/api";
import { formatPrice, TYPE_LABELS } from "../lib/format";
import { useAuth } from "../context/AuthContext";

const EMPTY = {
  title: "", description: "", price: "", type: "house", status: "for-sale", city: "", address: "",
  area: "", bedrooms: 0, bathrooms: 0, parking: 0, yearBuilt: "", images: "", features: "",
  featured: false, lat: "", lng: "", agentName: "", agentPhone: "", agentEmail: "",
};

const toForm = (p) => ({
  ...EMPTY, ...p,
  images: p.images.join("\n"),
  features: (p.features || []).join(", "),
  lat: p.location?.lat ?? "", lng: p.location?.lng ?? "",
  agentName: p.agent?.name || "", agentPhone: p.agent?.phone || "", agentEmail: p.agent?.email || "",
  yearBuilt: p.yearBuilt || "",
});

const toPayload = (f) => ({
  title: f.title, description: f.description, type: f.type, status: f.status, city: f.city, address: f.address,
  price: Number(f.price), area: Number(f.area), bedrooms: Number(f.bedrooms), bathrooms: Number(f.bathrooms),
  parking: Number(f.parking), yearBuilt: f.yearBuilt ? Number(f.yearBuilt) : undefined,
  images: f.images.split("\n").map((s) => s.trim()).filter(Boolean),
  features: f.features.split(",").map((s) => s.trim()).filter(Boolean),
  featured: !!f.featured,
  location: f.lat && f.lng ? { lat: Number(f.lat), lng: Number(f.lng) } : undefined,
  agent: { name: f.agentName, phone: f.agentPhone, email: f.agentEmail },
});

function Field({ label, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-xs text-white/50 mb-1 block">{label}</span>
      {children}
    </label>
  );
}

function PropertyForm({ initial, onClose, onSaved }) {
  const [f, setF] = useState(initial ? toForm(initial) : EMPTY);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const ch = (e) => setF({ ...f, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = toPayload(f);
      if (initial) await api(`/properties/${initial._id}`, { method: "PUT", body });
      else await api("/properties", { method: "POST", body });
      onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm overflow-y-auto p-4"
      onClick={onClose}
    >
      <motion.form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        className="bg-panel border border-white/10 rounded-3xl max-w-3xl mx-auto my-8 p-8"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-display text-2xl">{initial ? "Edit property" : "Add property"}</h2>
          <button type="button" onClick={onClose} aria-label="Close"><FaTimes /></button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Title" className="sm:col-span-2"><input className="input" name="title" value={f.title} onChange={ch} required /></Field>
          <Field label="Type">
            <select className="input" name="type" value={f.type} onChange={ch}>
              {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select className="input" name="status" value={f.status} onChange={ch}>
              <option value="for-sale">For sale</option>
              <option value="sold">Sold</option>
            </select>
          </Field>
          <Field label="City"><input className="input" name="city" value={f.city} onChange={ch} required /></Field>
          <Field label="Address"><input className="input" name="address" value={f.address} onChange={ch} required /></Field>
          <Field label="Price (PKR)"><input className="input" type="number" min="0" name="price" value={f.price} onChange={ch} required /></Field>
          <Field label="Area (sq ft)"><input className="input" type="number" min="0" name="area" value={f.area} onChange={ch} required /></Field>
          <Field label="Bedrooms"><input className="input" type="number" min="0" name="bedrooms" value={f.bedrooms} onChange={ch} /></Field>
          <Field label="Bathrooms"><input className="input" type="number" min="0" name="bathrooms" value={f.bathrooms} onChange={ch} /></Field>
          <Field label="Parking"><input className="input" type="number" min="0" name="parking" value={f.parking} onChange={ch} /></Field>
          <Field label="Year built"><input className="input" type="number" name="yearBuilt" value={f.yearBuilt} onChange={ch} /></Field>
          <Field label="Latitude"><input className="input" type="number" step="any" name="lat" value={f.lat} onChange={ch} /></Field>
          <Field label="Longitude"><input className="input" type="number" step="any" name="lng" value={f.lng} onChange={ch} /></Field>
          <Field label="Description" className="sm:col-span-2"><textarea className="input" rows="4" name="description" value={f.description} onChange={ch} required /></Field>
          <Field label="Image URLs (one per line)" className="sm:col-span-2"><textarea className="input" rows="3" name="images" value={f.images} onChange={ch} required /></Field>
          <Field label="Features (comma separated)" className="sm:col-span-2"><input className="input" name="features" value={f.features} onChange={ch} /></Field>
          <Field label="Agent name"><input className="input" name="agentName" value={f.agentName} onChange={ch} /></Field>
          <Field label="Agent phone"><input className="input" name="agentPhone" value={f.agentPhone} onChange={ch} /></Field>
          <Field label="Agent email" className="sm:col-span-2"><input className="input" type="email" name="agentEmail" value={f.agentEmail} onChange={ch} /></Field>
          <label className="flex items-center gap-3 sm:col-span-2">
            <input type="checkbox" name="featured" checked={f.featured} onChange={ch} className="accent-[#c9a45c] w-4 h-4" />
            <span>Show as featured on the homepage</span>
          </label>
        </div>

        {error && <p className="text-red-400 text-sm mt-4" role="alert">{error}</p>}
        <div className="flex gap-3 justify-end mt-8">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-gold" disabled={busy}>{busy ? "Saving..." : "Save property"}</button>
        </div>
      </motion.form>
    </motion.div>
  );
}

export default function Admin() {
  const [tab, setTab] = useState("properties");
  const [props, setProps] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [editing, setEditing] = useState(null); // null | "new" | property
  const [error, setError] = useState("");

  const { user } = useAuth();
  const isDemo = user?.role === "demo";
  const [photos, setPhotos] = useState({}); // inquiry id -> loaded photo list

  const load = useCallback(async () => {
    try {
      const [first, i, sub] = await Promise.all([api("/properties?limit=48&page=1"), api("/inquiries"), api("/newsletter")]);
      // the API pages at 48 per request: fetch the remaining pages so the table and stats cover every listing
      const rest = await Promise.all(
        Array.from({ length: Math.max(0, first.pages - 1) }, (_, n) => api(`/properties?limit=48&page=${n + 2}`))
      );
      setProps([...first.items, ...rest.flatMap((r) => r.items)]);
      setInquiries(i);
      setSubscribers(sub);
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  // every admin action: show the server's message (e.g. "read-only demo") instead of failing silently
  const run = async (fn) => {
    setError("");
    try {
      await fn();
      await load();
    } catch (e) {
      setError(e.message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const remove = (p) => {
    if (!window.confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    run(() => api(`/properties/${p._id}`, { method: "DELETE" }));
  };

  const markRead = (i) => run(() => api(`/inquiries/${i._id}/read`, { method: "PATCH" }));

  const removeInquiry = (i) => {
    if (!window.confirm(`Delete the enquiry from ${i.name}?`)) return;
    run(() => api(`/inquiries/${i._id}`, { method: "DELETE" }));
  };

  const removeSubscriber = (sub) => {
    if (!window.confirm(`Remove ${sub.email} from the newsletter?`)) return;
    run(() => api(`/newsletter/${sub._id}`, { method: "DELETE" }));
  };

  const loadPhotos = async (i) => {
    try {
      const list = await api(`/inquiries/${i._id}/images`);
      setPhotos((p) => ({ ...p, [i._id]: list }));
    } catch (e) {
      setError(e.message);
    }
  };

  const unread = inquiries.filter((i) => !i.read).length;
  const stats = [
    { label: "Total listings", value: props.length },
    { label: "For sale", value: props.filter((p) => p.status === "for-sale").length },
    { label: "Sold", value: props.filter((p) => p.status === "sold").length },
    { label: "New enquiries", value: unread },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 pt-36 pb-12 min-h-screen">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <span className="text-gold text-sm tracking-[0.3em] uppercase">Admin</span>
          <h1 className="font-display text-4xl md:text-5xl mt-3">Dashboard</h1>
        </div>
        <button className="btn-gold" onClick={() => setEditing("new")}><FaPlus /> Add property</button>
      </div>

      {isDemo && (
        <p className="glass rounded-2xl border-gold/40 px-6 py-4 mb-6 text-white/80">
          <b className="text-gold">Demo mode:</b> you can look around the whole dashboard, but changes are disabled and
          visitors' contact details are hidden.
        </p>
      )}
      {error && <p className="text-red-400 mb-6" role="alert">{error}</p>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass rounded-2xl p-6">
            <p className="font-display text-4xl gold-text">{s.value}</p>
            <p className="text-white/50 text-sm mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="flex gap-2 mb-6">
        {["properties", "inquiries", "subscribers"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-full border capitalize transition ${tab === t ? "bg-gold text-black border-gold" : "border-white/15 hover:border-gold"}`}
          >
            {t}{t === "inquiries" && unread > 0 ? ` (${unread})` : ""}{t === "subscribers" ? ` (${subscribers.length})` : ""}
          </button>
        ))}
      </div>

      {tab === "properties" ? (
        <div className="glass rounded-3xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-white/40 border-b border-white/10">
              <tr>
                <th className="p-4">Property</th><th className="p-4">Type</th><th className="p-4">City</th>
                <th className="p-4">Price</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {props.map((p) => (
                <tr key={p._id} className="border-b border-white/5 hover:bg-white/[0.03]">
                  <td className="p-4">
                    <Link to={`/properties/${p._id}`} className="flex items-center gap-3 hover:text-gold">
                      <img src={p.images[0]} alt="" className="w-14 h-10 rounded-lg object-cover" />
                      <span className="line-clamp-1 max-w-[220px]">{p.title}</span>
                    </Link>
                  </td>
                  <td className="p-4">{TYPE_LABELS[p.type]}</td>
                  <td className="p-4">{p.city}</td>
                  <td className="p-4 text-gold">{formatPrice(p.price)}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs ${p.status === "sold" ? "bg-red-500/20 text-red-400" : "bg-emerald-500/20 text-emerald-400"}`}>
                      {p.status === "sold" ? "Sold" : "For sale"}
                    </span>
                  </td>
                  <td className="p-4 text-right whitespace-nowrap">
                    <button className="p-2 hover:text-gold" aria-label="Edit" onClick={() => setEditing(p)}><FaEdit /></button>
                    <button className="p-2 hover:text-red-400" aria-label="Delete" onClick={() => remove(p)}><FaTrash /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === "subscribers" ? (
        <div className="glass rounded-3xl divide-y divide-white/10">
          {subscribers.length === 0 && <p className="text-white/50 text-center py-16">No subscribers yet.</p>}
          {subscribers.map((sub) => (
            <div key={sub._id} className="flex items-center justify-between gap-4 px-6 py-4">
              <div>
                <p>{sub.email}</p>
                <p className="text-white/40 text-xs">{new Date(sub.createdAt).toLocaleDateString()}</p>
              </div>
              <button className="btn-ghost !py-1.5 !px-4 text-sm hover:!text-red-400 hover:!border-red-400" onClick={() => removeSubscriber(sub)}><FaTrash /> Remove</button>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.length === 0 && <p className="text-white/50 text-center py-16 glass rounded-3xl">No enquiries yet.</p>}
          {inquiries.map((i) => (
            <div key={i._id} className={`glass rounded-2xl p-6 ${!i.read ? "border-gold/40" : ""}`}>
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <p className="font-semibold">{i.name} {!i.read && <span className="ml-2 text-[10px] bg-gold text-black px-2 py-0.5 rounded-full">NEW</span>}</p>
                  <p className="text-white/50 text-sm">
                    <a href={`mailto:${i.email}`} className="hover:text-gold">{i.email}</a>{i.phone && ` · ${i.phone}`}
                  </p>
                </div>
                <p className="text-white/40 text-sm">{new Date(i.createdAt).toLocaleString()}</p>
              </div>
              {i.kind && i.kind !== "inquiry" && (
                <span className="inline-block mt-3 mr-2 text-[10px] uppercase tracking-widest border border-gold/50 text-gold px-2 py-0.5 rounded-full">
                  {i.kind === "viewing" ? "Viewing request" : "Sell your property"}
                </span>
              )}
              {i.property && <p className="text-gold text-sm mt-3">Re: {i.property.title}</p>}
              {i.kind === "viewing" && i.viewingDate && (
                <p className="text-white/80 text-sm mt-2">
                  Wants to view on <b>{new Date(i.viewingDate).toLocaleDateString()}</b>, {i.viewingTime} · contact by {i.contactMethod}
                </p>
              )}
              {i.kind === "sell" && i.sell && (
                <p className="text-white/80 text-sm mt-2">
                  {[i.sell.type, i.sell.city, i.sell.address, i.sell.bedrooms && `${i.sell.bedrooms} bed`, i.sell.area && `${i.sell.area} sq ft`, i.sell.price && `Rs ${Number(i.sell.price).toLocaleString()}`]
                    .filter(Boolean)
                    .join(" · ")}{" "}
                  · contact by {i.contactMethod}
                </p>
              )}
              {i.imageCount > 0 &&
                (photos[i._id] ? (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {photos[i._id].map((src, n) => (
                      <img key={n} src={src} alt={`Photo ${n + 1} from ${i.name}`} className="w-28 h-28 rounded-lg object-cover border border-white/10" />
                    ))}
                  </div>
                ) : (
                  <button className="btn-ghost !py-1.5 !px-4 text-sm mt-3" onClick={() => loadPhotos(i)}>
                    Show {i.imageCount} photo{i.imageCount > 1 ? "s" : ""}
                  </button>
                ))}
              <p className="text-white/70 mt-3 leading-7 whitespace-pre-wrap">{i.message}</p>
              <div className="flex gap-3 mt-4">
                {!i.read && <button className="btn-ghost !py-1.5 !px-4 text-sm" onClick={() => markRead(i)}><FaCheck /> Mark read</button>}
                <button className="btn-ghost !py-1.5 !px-4 text-sm hover:!text-red-400 hover:!border-red-400" onClick={() => removeInquiry(i)}><FaTrash /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {editing && (
          <PropertyForm
            initial={editing === "new" ? null : editing}
            onClose={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              load();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
