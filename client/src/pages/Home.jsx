import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { FaArrowRight, FaShieldAlt, FaHandshake, FaChartLine, FaKey, FaSearch, FaFileSignature } from "react-icons/fa";
import { api } from "../lib/api";
import { TYPE_LABELS } from "../lib/format";
import PropertyCard from "../components/PropertyCard";
import { Reveal, SectionHeading, Counter, CardSkeleton } from "../components/ui";

const HERO_IMG =
  "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=2000&q=80";

const heroWords = ["Find", "a", "home", "worth"];

function Hero() {
  const ref = useRef(null);
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "60%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const [cities, setCities] = useState([]);
  const [form, setForm] = useState({ type: "", city: "", maxPrice: "" });

  useEffect(() => {
    api("/properties/meta/summary").then((d) => setCities(d.cities || [])).catch(() => {});
  }, []);

  const submit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(Object.entries(form).filter(([, v]) => v));
    navigate(`/properties?${params}`);
  };

  return (
    <section ref={ref} className="relative min-h-screen flex items-center overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0">
        <motion.img
          src={HERO_IMG}
          alt=""
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/50 to-ink" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/80 to-transparent" />
      </motion.div>

      <motion.div
        animate={{ y: [0, -30, 0], x: [0, 20, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 right-[10%] w-72 h-72 rounded-full bg-gold/15 blur-[100px]"
      />

      <motion.div style={{ y: textY, opacity }} className="relative max-w-7xl mx-auto px-6 pt-32 pb-24 w-full">
        <motion.span
          initial={{ opacity: 0, letterSpacing: "0.6em" }}
          animate={{ opacity: 1, letterSpacing: "0.3em" }}
          transition={{ duration: 1.2, delay: 0.3 }}
          className="text-gold text-sm uppercase"
        >
          Premium real estate
        </motion.span>

        <h1 className="font-display text-5xl md:text-8xl font-semibold leading-[1.05] mt-6 max-w-4xl">
          {heroWords.map((w, i) => (
            <span key={i} className="inline-block overflow-hidden align-bottom mr-4">
              <motion.span
                className="inline-block"
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.9, delay: 0.5 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              >
                {w}
              </motion.span>
            </span>
          ))}
          <span className="inline-block overflow-hidden align-bottom">
            <motion.span
              className="inline-block gold-text"
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.9, delay: 1, ease: [0.22, 1, 0.36, 1] }}
            >
              living in.
            </motion.span>
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3, duration: 0.8 }}
          className="text-white/70 text-lg mt-8 max-w-xl leading-8"
        >
          Discover handpicked villas, apartments, houses and plots in the most sought-after locations.
        </motion.p>

        <motion.form
          onSubmit={submit}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 0.8 }}
          className="glass rounded-3xl p-4 mt-12 grid gap-3 md:grid-cols-4 max-w-4xl"
        >
          <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} aria-label="Property type">
            <option value="">All types</option>
            {Object.entries(TYPE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <select className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} aria-label="City">
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select className="input" value={form.maxPrice} onChange={(e) => setForm({ ...form, maxPrice: e.target.value })} aria-label="Max price">
            <option value="">Any budget</option>
            <option value="30000000">Up to Rs 3 Crore</option>
            <option value="60000000">Up to Rs 6 Crore</option>
            <option value="100000000">Up to Rs 10 Crore</option>
            <option value="250000000">Up to Rs 25 Crore</option>
          </select>
          <button className="btn-gold"><FaSearch /> Search</button>
        </motion.form>
      </motion.div>

      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 w-6 h-10 rounded-full border border-white/30 flex justify-center pt-2"
      >
        <span className="w-1 h-2 rounded-full bg-gold" />
      </motion.div>
    </section>
  );
}

function Marquee() {
  const items = ["Luxury Villas", "Modern Apartments", "Family Homes", "Prime Plots", "Commercial Spaces", "Gated Communities"];
  return (
    <div className="border-y border-white/10 py-6 overflow-hidden bg-panel/40">
      <div className="marquee flex w-max gap-12 whitespace-nowrap">
        {[...items, ...items, ...items, ...items].map((t, i) => (
          <span key={i} className="font-display text-2xl text-white/30 flex items-center gap-12">
            {t} <span className="text-gold">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Stats({ summary }) {
  const stats = [
    { n: summary?.total || 0, s: "+", label: "Properties" },
    { n: summary?.sold || 0, s: "+", label: "Sold" },
    { n: summary?.cities?.length || 0, s: "", label: "Cities" },
    { n: 98, s: "%", label: "Happy clients" },
  ];
  return (
    <section className="max-w-7xl mx-auto px-6 py-24 grid grid-cols-2 md:grid-cols-4 gap-8">
      {stats.map((s, i) => (
        <Reveal key={s.label} delay={i * 0.1} className="text-center">
          <p className="font-display text-5xl md:text-6xl gold-text">
            <Counter to={s.n} suffix={s.s} />
          </p>
          <p className="text-white/50 mt-2 tracking-wide">{s.label}</p>
        </Reveal>
      ))}
    </section>
  );
}

function Featured() {
  const [items, setItems] = useState(null);
  useEffect(() => {
    api("/properties?featured=true&limit=6&status=for-sale").then((d) => setItems(d.items || [])).catch(() => setItems([]));
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading eyebrow="Handpicked" title="Featured properties" />
        <Reveal className="mb-12">
          <Link to="/properties" className="btn-ghost">View all <FaArrowRight /></Link>
        </Reveal>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {items === null
          ? Array.from({ length: 3 }, (_, i) => <CardSkeleton key={i} />)
          : items.map((p, i) => <PropertyCard key={p._id} property={p} index={i} />)}
      </div>
    </section>
  );
}

const categoryImages = {
  villa: "1512917774080-9991f1c4c750",
  house: "1568605114967-8130f3a36994",
  apartment: "1545324418-cc1a3fa10c00",
  plot: "1480074568708-e7b720bb3f09",
  commercial: "1486406146926-c627a92ad1ab",
};

function Categories({ summary }) {
  return (
    <section className="max-w-7xl mx-auto px-6 py-24">
      <SectionHeading eyebrow="Browse" title="Find your type of property" />
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {Object.entries(TYPE_LABELS).map(([key, label], i) => (
          <Reveal key={key} delay={i * 0.08}>
            <Link
              to={`/properties?type=${key}`}
              className="group relative block h-72 rounded-3xl overflow-hidden"
            >
              <img
                src={`https://images.unsplash.com/photo-${categoryImages[key]}?auto=format&fit=crop&w=600&q=70`}
                alt={label}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent group-hover:from-gold/40 transition-colors duration-500" />
              <div className="absolute bottom-5 left-5">
                <p className="font-display text-2xl">{label}</p>
                <p className="text-white/60 text-sm">{summary?.types?.[key] || 0} listings</p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function WhyUs() {
  const items = [
    { icon: FaShieldAlt, title: "Verified listings", text: "Every property is checked for ownership and documentation before it goes live." },
    { icon: FaHandshake, title: "Trusted agents", text: "Experienced local agents guide you from the first viewing to the final handover." },
    { icon: FaChartLine, title: "Smart investment", text: "Honest pricing and area insights so you invest where value grows." },
    { icon: FaKey, title: "Hassle-free closing", text: "We handle paperwork and negotiation so you can move in with peace of mind." },
  ];
  return (
    <section className="bg-panel/50 border-y border-white/10 py-24">
      <div className="max-w-7xl mx-auto px-6">
        <SectionHeading eyebrow="Why Aurum" title="A better way to buy property" center />
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.1}>
              <motion.div
                whileHover={{ y: -8 }}
                className="h-full p-8 rounded-3xl border border-white/10 bg-ink hover:border-gold/50 transition-colors"
              >
                <div className="w-14 h-14 rounded-2xl grid place-items-center bg-gold/10 text-gold text-xl">
                  <Icon />
                </div>
                <h3 className="font-semibold text-lg mt-6">{title}</h3>
                <p className="text-white/50 mt-3 leading-7 text-sm">{text}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Process() {
  const steps = [
    { icon: FaSearch, title: "Search", text: "Filter by city, type, budget and bedrooms to shortlist what fits." },
    { icon: FaHandshake, title: "Visit & enquire", text: "Send an enquiry and our agent arranges a viewing at your convenience." },
    { icon: FaFileSignature, title: "Close the deal", text: "We support negotiation, paperwork and transfer until you get the keys." },
  ];
  return (
    <section className="max-w-7xl mx-auto px-6 py-24">
      <SectionHeading eyebrow="How it works" title="Three simple steps" />
      <div className="grid md:grid-cols-3 gap-8 relative">
        {steps.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 0.15}>
            <div className="relative p-8 rounded-3xl border border-white/10 bg-panel h-full overflow-hidden">
              <span className="absolute -top-4 -right-2 font-display text-9xl text-white/[0.04]">{i + 1}</span>
              <Icon className="text-gold text-3xl" />
              <h3 className="font-display text-2xl mt-6">{title}</h3>
              <p className="text-white/50 mt-3 leading-7">{text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="max-w-7xl mx-auto px-6 pb-8">
      <Reveal>
        <div className="relative rounded-[2rem] overflow-hidden border border-gold/30 p-12 md:p-20 text-center bg-gradient-to-br from-panel-2 to-ink">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-96 h-96 bg-gold/20 rounded-full blur-[120px]" />
          <h2 className="relative font-display text-4xl md:text-6xl max-w-3xl mx-auto leading-tight">
            Ready to find your <span className="gold-text">dream property?</span>
          </h2>
          <p className="relative text-white/60 mt-6 max-w-xl mx-auto">
            Talk to one of our agents today and get a personalised shortlist within 24 hours.
          </p>
          <div className="relative flex flex-wrap gap-4 justify-center mt-10">
            <Link to="/properties" className="btn-gold">Browse properties</Link>
            <Link to="/contact" className="btn-ghost">Talk to an agent</Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export default function Home() {
  const [summary, setSummary] = useState(null);
  useEffect(() => {
    api("/properties/meta/summary").then(setSummary).catch(() => {});
  }, []);

  return (
    <>
      <Hero />
      <Marquee />
      <Stats summary={summary} />
      <Featured />
      <Categories summary={summary} />
      <WhyUs />
      <Process />
      <CTA />
    </>
  );
}
