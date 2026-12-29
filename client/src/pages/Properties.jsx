import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FaFilter, FaTimes } from "react-icons/fa";
import { api } from "../lib/api";
import { TYPE_LABELS } from "../lib/format";
import PropertyCard from "../components/PropertyCard";
import SearchBox from "../components/SearchBox";
import { CardSkeleton } from "../components/ui";

const PRICES = [
  { label: "Any", min: "", max: "" },
  { label: "Under Rs 3 Crore", min: "", max: "30000000" },
  { label: "Rs 3 - 6 Crore", min: "30000000", max: "60000000" },
  { label: "Rs 6 - 10 Crore", min: "60000000", max: "100000000" },
  { label: "Above Rs 10 Crore", min: "100000000", max: "" },
];

export default function Properties() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [cities, setCities] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState(params.get("q") || "");

  const get = (k) => params.get(k) || "";
  const qs = params.toString();

  useEffect(() => {
    api("/properties/meta/summary").then((d) => setCities(d.cities || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- show the skeleton again while new filters load
    setData(null);
    setError("");
    api(`/properties?${qs}&limit=9`)
      .then((d) => !cancelled && setData(d))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [qs]);

  const set = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in patch)) next.delete("page");
    setParams(next);
  };

  const priceIdx = PRICES.findIndex((p) => p.min === get("minPrice") && p.max === get("maxPrice"));
  const hasFilters = ["q", "type", "city", "minPrice", "maxPrice", "beds"].some((k) => get(k));

  const panel = (
    <div className="space-y-6">
      <SearchBox
        value={search}
        onChange={setSearch}
        onSubmit={() => set({ q: search.trim() })}
        onPick={(patch) => {
          setSearch("");
          set({ q: "", ...patch });
        }}
      />

      <div>
        <label className="text-sm text-white/60 mb-2 block">Type</label>
        <div className="flex flex-wrap gap-2">
          {["", ...Object.keys(TYPE_LABELS)].map((t) => (
            <button
              key={t}
              onClick={() => set({ type: t })}
              className={`px-4 py-2 rounded-full text-sm border transition ${
                get("type") === t ? "bg-gold text-black border-gold" : "border-white/15 hover:border-gold"
              }`}
            >
              {t ? TYPE_LABELS[t] : "All"}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm text-white/60 mb-2 block">City</label>
        <select className="input" value={get("city")} onChange={(e) => set({ city: e.target.value })}>
          <option value="">All cities</option>
          {cities.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div>
        <label className="text-sm text-white/60 mb-2 block">Price</label>
        <select
          className="input"
          value={priceIdx < 0 ? 0 : priceIdx}
          onChange={(e) => {
            const p = PRICES[e.target.value];
            set({ minPrice: p.min, maxPrice: p.max });
          }}
        >
          {PRICES.map((p, i) => <option key={p.label} value={i}>{p.label}</option>)}
        </select>
      </div>

      <div>
        <label className="text-sm text-white/60 mb-2 block">Bedrooms</label>
        <div className="flex gap-2">
          {["", "1", "2", "3", "4", "5"].map((b) => (
            <button
              key={b}
              onClick={() => set({ beds: b })}
              className={`w-11 h-11 rounded-xl text-sm border transition ${
                get("beds") === b ? "bg-gold text-black border-gold" : "border-white/15 hover:border-gold"
              }`}
            >
              {b ? `${b}+` : "Any"}
            </button>
          ))}
        </div>
      </div>

      {hasFilters && (
        <button
          onClick={() => {
            setSearch("");
            setParams({});
          }}
          className="text-gold text-sm flex items-center gap-2"
        >
          <FaTimes /> Clear all filters
        </button>
      )}
    </div>
  );

  const page = data?.page || 1;

  return (
    <div className="max-w-7xl mx-auto px-6 pt-36 pb-12">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <span className="text-gold text-sm tracking-[0.3em] uppercase">Listings</span>
        <h1 className="font-display text-4xl md:text-6xl mt-3">Properties for sale</h1>
      </motion.div>

      <div className="grid lg:grid-cols-[300px_1fr] gap-10">
        <aside className="hidden lg:block glass rounded-3xl p-6 h-fit sticky top-28">{panel}</aside>

        <div>
          <div className="flex items-center justify-between mb-6 gap-4">
            <div>
              <p className="text-white/60">
                {data ? `${data.total} propert${data.total === 1 ? "y" : "ies"} found` : "Loading..."}
              </p>
              {data?.didYouMean && (
                <p className="text-sm text-white/40 mt-1">
                  Showing results for <span className="text-gold">{data.didYouMean}</span>
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <button className="lg:hidden btn-ghost !py-2 !px-4" onClick={() => setShowFilters(true)}>
                <FaFilter /> Filters
              </button>
              <select className="input !w-auto !py-2" value={get("sort") || "newest"} onChange={(e) => set({ sort: e.target.value })} aria-label="Sort">
                <option value="newest">Newest</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="area-desc">Largest area</option>
              </select>
            </div>
          </div>

          {error ? (
            <p className="text-red-400 py-20 text-center">{error}</p>
          ) : !data ? (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }, (_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : data.items.length === 0 ? (
            <div className="text-center py-24 glass rounded-3xl">
              <p className="font-display text-3xl">No properties match</p>
              <p className="text-white/50 mt-3">Try changing or clearing your filters.</p>
            </div>
          ) : (
            <>
              <motion.div layout className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                  {data.items.map((p, i) => <PropertyCard key={p._id} property={p} index={i} />)}
                </AnimatePresence>
              </motion.div>

              {data.pages > 1 && (
                <div className="flex justify-center gap-2 mt-12">
                  {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      onClick={() => {
                        set({ page: n === 1 ? "" : String(n) });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className={`w-11 h-11 rounded-full border transition ${
                        n === page ? "bg-gold text-black border-gold" : "border-white/15 hover:border-gold"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm lg:hidden"
            onClick={() => setShowFilters(false)}
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-panel h-full w-[85%] max-w-sm p-6 overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-display text-2xl">Filters</h2>
                <button onClick={() => setShowFilters(false)} aria-label="Close filters"><FaTimes /></button>
              </div>
              {panel}
              <button className="btn-gold w-full mt-8" onClick={() => setShowFilters(false)}>Show results</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
