import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FaBed, FaBath, FaRulerCombined, FaHeart, FaRegHeart, FaMapMarkerAlt } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { formatPrice, formatArea, TYPE_LABELS } from "../lib/format";

export default function PropertyCard({ property: p, index = 0 }) {
  const { user, favorites, toggleFavorite } = useAuth();
  const navigate = useNavigate();
  const liked = favorites.includes(p._id);

  const onHeart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!(await toggleFavorite(p._id))) navigate("/login", { state: { from: "/properties" } });
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -8 }}
      className="group relative rounded-3xl overflow-hidden border border-white/10 bg-panel hover:border-gold/50 transition-colors"
    >
      <Link to={`/properties/${p._id}`} className="block">
        <div className="relative h-60 overflow-hidden">
          <img
            src={p.images[0]}
            alt={p.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-[900ms] group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-panel via-transparent to-transparent" />
          <span className="absolute top-4 left-4 glass text-xs px-3 py-1 rounded-full">
            {TYPE_LABELS[p.type]}
          </span>
          {p.status === "sold" && (
            <span className="absolute top-4 right-16 bg-red-500/90 text-xs px-3 py-1 rounded-full font-medium">
              Sold
            </span>
          )}
          {p.featured && p.status !== "sold" && (
            <span className="absolute top-4 right-16 bg-gold text-black text-xs px-3 py-1 rounded-full font-medium">
              Featured
            </span>
          )}
          <p className="absolute bottom-4 left-5 font-display text-2xl gold-text">{formatPrice(p.price)}</p>
        </div>

        <div className="p-6">
          <h3 className="font-semibold text-lg leading-snug line-clamp-1 group-hover:text-gold transition-colors">
            {p.title}
          </h3>
          <p className="flex items-center gap-2 text-white/50 text-sm mt-2">
            <FaMapMarkerAlt className="text-gold shrink-0" /> {p.address}
          </p>

          <div className="flex items-center gap-5 mt-5 pt-5 border-t border-white/10 text-sm text-white/70">
            {p.bedrooms > 0 && (
              <span className="flex items-center gap-2"><FaBed className="text-gold" /> {p.bedrooms}</span>
            )}
            {p.bathrooms > 0 && (
              <span className="flex items-center gap-2"><FaBath className="text-gold" /> {p.bathrooms}</span>
            )}
            <span className="flex items-center gap-2"><FaRulerCombined className="text-gold" /> {formatArea(p.area)}</span>
          </div>
        </div>
      </Link>

      <button
        onClick={onHeart}
        aria-label={liked ? "Remove from favourites" : "Add to favourites"}
        title={user ? "" : "Log in to save"}
        className="absolute top-4 right-4 w-9 h-9 grid place-items-center rounded-full glass hover:scale-110 transition"
      >
        {liked ? <FaHeart className="text-red-500" /> : <FaRegHeart />}
      </button>
    </motion.article>
  );
}
