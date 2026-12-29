import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FaBars, FaTimes, FaHeart } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const isStaff = (user) => user?.role === "admin" || user?.role === "demo";

const links = [
  { to: "/", label: "Home" },
  { to: "/properties", label: "Properties" },
  { to: "/sell", label: "Sell" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { user, logout, favorites } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkClass = ({ isActive }) =>
    `relative py-1 transition-colors hover:text-gold ${isActive ? "text-gold" : "text-white/80"}`;

  const doLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled ? "glass py-3" : "py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link to="/" className="font-display text-2xl font-semibold tracking-wide">
          <span className="gold-text">Aurum</span> Estates
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === "/"} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          {isStaff(user) && (
            <NavLink to="/admin" className={linkClass}>Dashboard</NavLink>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-4 text-sm">
          {user ? (
            <>
              <Link to="/favorites" className="relative text-white/80 hover:text-gold transition" aria-label="Favourites">
                <FaHeart />
                {favorites.length > 0 && (
                  <span className="absolute -top-2 -right-3 bg-gold text-black text-[10px] w-4 h-4 rounded-full grid place-items-center font-bold">
                    {favorites.length}
                  </span>
                )}
              </Link>
              <span className="text-white/60">Hi, {user.name.split(" ")[0]}</span>
              <button onClick={doLogout} className="btn-ghost !py-2 !px-5">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-white/80 hover:text-gold transition">Login</Link>
              <Link to="/register" className="btn-gold !py-2 !px-5">Sign up</Link>
            </>
          )}
        </div>

        <button
          className="md:hidden text-2xl"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden glass mt-3"
          >
            <div className="flex flex-col gap-4 p-6">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} end={l.to === "/"} onClick={() => setOpen(false)} className={linkClass}>
                  {l.label}
                </NavLink>
              ))}
              {user ? (
                <>
                  <Link to="/favorites" onClick={() => setOpen(false)}>Favourites ({favorites.length})</Link>
                  {isStaff(user) && <Link to="/admin" onClick={() => setOpen(false)}>Dashboard</Link>}
                  <button onClick={doLogout} className="text-left text-gold">Logout</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)}>Login</Link>
                  <Link to="/register" onClick={() => setOpen(false)} className="text-gold">Sign up</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
