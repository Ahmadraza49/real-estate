import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaBed, FaBath, FaRulerCombined, FaCar, FaCalendarAlt, FaMapMarkerAlt, FaCheckCircle,
  FaChevronLeft, FaChevronRight, FaTimes, FaWhatsapp, FaPhoneAlt, FaEye,
} from "react-icons/fa";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { formatPrice, formatArea, TYPE_LABELS } from "../lib/format";
import PropertyCard from "../components/PropertyCard";
import InquiryForm from "../components/InquiryForm";
import ViewingForm from "../components/ViewingForm";
import { Reveal, Spinner } from "../components/ui";

function Gallery({ images, title }) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const step = useCallback((d) => setActive((a) => (a + d + images.length) % images.length), [images.length]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, step]);

  return (
    <>
      <div className="grid gap-3">
        <button
          onClick={() => setLightbox(true)}
          className="relative h-[320px] md:h-[520px] rounded-3xl overflow-hidden group cursor-zoom-in"
          aria-label="Open gallery"
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={active}
              src={images[active]}
              alt={title}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 w-full h-full object-cover"
            />
          </AnimatePresence>
          <span className="absolute bottom-4 right-4 glass text-xs px-3 py-1 rounded-full">
            {active + 1} / {images.length}
          </span>
        </button>

        {images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {images.map((src, i) => (
              <button
                key={src + i}
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}`}
                className={`shrink-0 w-28 h-20 rounded-xl overflow-hidden border-2 transition ${
                  i === active ? "border-gold" : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/95 grid place-items-center"
            onClick={() => setLightbox(false)}
          >
            <button className="absolute top-6 right-6 text-2xl" aria-label="Close" onClick={() => setLightbox(false)}>
              <FaTimes />
            </button>
            {images.length > 1 && (
              <>
                <button
                  className="absolute left-4 md:left-10 text-3xl p-3 glass rounded-full"
                  aria-label="Previous"
                  onClick={(e) => { e.stopPropagation(); step(-1); }}
                >
                  <FaChevronLeft />
                </button>
                <button
                  className="absolute right-4 md:right-10 text-3xl p-3 glass rounded-full"
                  aria-label="Next"
                  onClick={(e) => { e.stopPropagation(); step(1); }}
                >
                  <FaChevronRight />
                </button>
              </>
            )}
            <motion.img
              key={active}
              src={images[active]}
              alt={title}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-[92vw] max-h-[88vh] rounded-2xl object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Slider({ label, value, set, min, max, step = 1, unit }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-2">
        <span className="text-white/60">{label}</span>
        <span className="text-gold">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        className="w-full accent-[#c9a45c]"
      />
    </div>
  );
}

function Mortgage({ price }) {
  const [down, setDown] = useState(20);
  const [rate, setRate] = useState(14);
  const [years, setYears] = useState(15);

  const principal = price * (1 - down / 100);
  const r = rate / 100 / 12;
  const n = years * 12;
  const monthly = r === 0 ? principal / n : (principal * r) / (1 - Math.pow(1 + r, -n));

  return (
    <div className="glass rounded-3xl p-8">
      <h3 className="font-display text-2xl mb-6">Mortgage calculator</h3>
      <div className="grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-6">
          <Slider label="Down payment" value={down} set={setDown} min={10} max={80} unit="%" />
          <Slider label="Interest rate" value={rate} set={setRate} min={5} max={25} step={0.5} unit="%" />
          <Slider label="Loan term" value={years} set={setYears} min={5} max={25} unit=" yrs" />
        </div>
        <div className="text-center md:text-left">
          <p className="text-white/50 text-sm">Estimated monthly payment</p>
          <p className="font-display text-4xl gold-text mt-2">{formatPrice(Math.round(monthly))}</p>
          <p className="text-white/40 text-sm mt-3">
            Loan amount {formatPrice(Math.round(principal))}. Estimate only; actual rates vary by bank.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function PropertyDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset when moving to another property
    setData(null);
    setError("");
    api(`/properties/${id}`)
      .then((d) => !cancelled && setData(d))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [id]);

  // count one view per property per browser session (refreshes and the admin's own edits don't count)
  const { user, loading: authLoading } = useAuth();
  const isStaff = user?.role === "admin" || user?.role === "demo";
  useEffect(() => {
    const key = `viewed:${id}`;
    if (authLoading || isStaff || sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    api(`/properties/${id}/view`, { method: "POST" }).catch(() => {});
  }, [id, isStaff, authLoading]);

  if (error)
    return (
      <div className="min-h-screen grid place-items-center text-center px-6">
        <div>
          <p className="font-display text-5xl">{error}</p>
          <Link to="/properties" className="btn-gold mt-8">Back to properties</Link>
        </div>
      </div>
    );
  if (!data) return <div className="pt-40 min-h-screen"><Spinner /></div>;

  const { property: p, similar } = data;
  const facts = [
    p.bedrooms > 0 && { icon: FaBed, label: "Bedrooms", value: p.bedrooms },
    p.bathrooms > 0 && { icon: FaBath, label: "Bathrooms", value: p.bathrooms },
    { icon: FaRulerCombined, label: "Area", value: formatArea(p.area) },
    p.parking > 0 && { icon: FaCar, label: "Parking", value: p.parking },
    p.yearBuilt && { icon: FaCalendarAlt, label: "Built", value: p.yearBuilt },
  ].filter(Boolean);

  const { lat, lng } = p.location || {};
  const mapSrc =
    lat && lng
      ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.01}%2C${lat - 0.006}%2C${lng + 0.01}%2C${lat + 0.006}&layer=mapnik&marker=${lat}%2C${lng}`
      : null;

  return (
    <div className="max-w-7xl mx-auto px-6 pt-32 pb-12">
      <nav className="text-sm text-white/40 mb-6">
        <Link to="/" className="hover:text-gold">Home</Link> / <Link to="/properties" className="hover:text-gold">Properties</Link> / <span className="text-white/70">{p.title}</span>
      </nav>

      <Gallery images={p.images} title={p.title} />

      <div className="grid lg:grid-cols-[1fr_380px] gap-10 mt-10">
        <div className="space-y-12">
          <Reveal>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="glass text-xs px-3 py-1 rounded-full">{TYPE_LABELS[p.type]}</span>
              <span className={`text-xs px-3 py-1 rounded-full ${p.status === "sold" ? "bg-red-500/90" : "bg-gold text-black"}`}>
                {p.status === "sold" ? "Sold" : "For sale"}
              </span>
              <span className="text-white/40 text-xs flex items-center gap-1"><FaEye /> {p.views} views</span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl leading-tight">{p.title}</h1>
            <p className="flex items-center gap-2 text-white/60 mt-3"><FaMapMarkerAlt className="text-gold" /> {p.address}</p>
            <p className="font-display text-4xl gold-text mt-6">{formatPrice(p.price)}</p>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="glass rounded-2xl p-5 text-center">
                  <Icon className="text-gold text-xl mx-auto" />
                  <p className="font-semibold mt-3 text-sm">{value}</p>
                  <p className="text-white/40 text-xs mt-1">{label}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal>
            <h2 className="font-display text-2xl mb-4">About this property</h2>
            <p className="text-white/70 leading-8">{p.description}</p>
          </Reveal>

          {p.features?.length > 0 && (
            <Reveal>
              <h2 className="font-display text-2xl mb-5">Features & amenities</h2>
              <ul className="grid sm:grid-cols-2 gap-3">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-3 text-white/70">
                    <FaCheckCircle className="text-gold shrink-0" /> {f}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          {mapSrc && (
            <Reveal>
              <h2 className="font-display text-2xl mb-5">Location</h2>
              <iframe
                title="Map"
                src={mapSrc}
                loading="lazy"
                className="w-full h-80 rounded-3xl border border-white/10 [filter:invert(90%)_hue-rotate(180deg)_brightness(0.9)]"
              />
            </Reveal>
          )}

          {p.status !== "sold" && <Reveal><Mortgage price={p.price} /></Reveal>}
        </div>

        <aside className="lg:sticky lg:top-28 h-fit space-y-6">
          {p.agent?.name && (
            <div className="glass rounded-3xl p-6">
              <p className="text-white/40 text-xs uppercase tracking-widest">Listing agent</p>
              <div className="flex items-center gap-4 mt-4">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-gold-light to-gold text-black grid place-items-center font-display text-xl font-semibold">
                  {p.agent.name[0]}
                </div>
                <div>
                  <p className="font-semibold">{p.agent.name}</p>
                  <p className="text-white/50 text-sm">{p.agent.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-5">
                <a href={`tel:${p.agent.phone}`} className="btn-ghost !px-4 !py-2.5 text-sm"><FaPhoneAlt /> Call</a>
                <a
                  href={`https://wa.me/${(p.agent.phone || "").replace(/\D/g, "")}?text=${encodeURIComponent(`Hi, I am interested in "${p.title}"`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost !px-4 !py-2.5 text-sm"
                >
                  <FaWhatsapp /> WhatsApp
                </a>
              </div>
            </div>
          )}

          <div className="glass rounded-3xl p-6">
            <h3 className="font-display text-2xl mb-5">Book a viewing</h3>
            <ViewingForm propertyId={p._id} propertyTitle={p.title} />
          </div>

          <div className="glass rounded-3xl p-6">
            <h3 className="font-display text-2xl mb-5">Ask a question</h3>
            <InquiryForm propertyId={p._id} defaultMessage={`I am interested in "${p.title}". Please contact me with more details.`} />
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-24">
          <h2 className="font-display text-3xl mb-8">Similar properties</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {similar.map((s, i) => <PropertyCard key={s._id} property={s} index={i} />)}
          </div>
        </section>
      )}
    </div>
  );
}
