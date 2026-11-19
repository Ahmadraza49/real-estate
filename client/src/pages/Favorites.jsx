import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import PropertyCard from "../components/PropertyCard";
import { CardSkeleton } from "../components/ui";

export default function Favorites() {
  const { favorites } = useAuth();
  const [items, setItems] = useState(null);

  useEffect(() => {
    api("/favorites").then(setItems).catch(() => setItems([]));
  }, []);

  const visible = items?.filter((p) => favorites.includes(p._id));

  return (
    <div className="max-w-7xl mx-auto px-6 pt-36 pb-12 min-h-screen">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <span className="text-gold text-sm tracking-[0.3em] uppercase">Saved</span>
        <h1 className="font-display text-4xl md:text-6xl mt-3">Your favourites</h1>
      </motion.div>

      {!visible ? (
        <div className="grid md:grid-cols-3 gap-8">{Array.from({ length: 3 }, (_, i) => <CardSkeleton key={i} />)}</div>
      ) : visible.length === 0 ? (
        <div className="glass rounded-3xl text-center py-24">
          <p className="font-display text-3xl">Nothing saved yet</p>
          <p className="text-white/50 mt-3">Tap the heart on any property to save it here.</p>
          <Link to="/properties" className="btn-gold mt-8">Browse properties</Link>
        </div>
      ) : (
        <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {visible.map((p, i) => <PropertyCard key={p._id} property={p} index={i} />)}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
