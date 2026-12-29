import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaMapMarkerAlt, FaHome, FaTag } from "react-icons/fa";
import { api } from "../lib/api";

const ICONS = { city: FaMapMarkerAlt, type: FaTag, property: FaHome };

/** Search input with live suggestions and "did you mean" typo correction. */
export default function SearchBox({ value, onChange, onSubmit, onPick }) {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [didYouMean, setDidYouMean] = useState(null);
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);

  useEffect(() => {
    const q = value.trim();
    if (!q) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear the old suggestions when the box is emptied
      setItems([]);
      setDidYouMean(null);
      return;
    }
    let stale = false;
    const t = setTimeout(() => {
      api(`/properties/suggest?q=${encodeURIComponent(q)}`)
        .then((d) => {
          if (stale) return;
          setItems(d.suggestions);
          setDidYouMean(d.didYouMean);
        })
        .catch(() => {});
    }, 200);
    return () => {
      stale = true;
      clearTimeout(t);
    };
  }, [value]);

  useEffect(() => {
    const close = (e) => !wrap.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const pick = (s) => {
    setOpen(false);
    if (s.kind === "property") navigate(`/properties/${s.id}`);
    else onPick(s.params, s.label);
  };

  return (
    <div ref={wrap} className="relative">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setOpen(false);
          onSubmit();
        }}
      >
        <label className="text-sm text-white/60 mb-2 block">Search</label>
        <input
          className="input"
          placeholder="Title, area, city..."
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          autoComplete="off"
        />
      </form>

      {open && value.trim() && (items.length > 0 || didYouMean) && (
        <ul className="absolute z-30 left-0 right-0 mt-2 rounded-2xl border border-white/10 bg-panel shadow-2xl overflow-hidden">
          {didYouMean && (
            <li className="px-4 py-2 text-xs text-white/50 border-b border-white/10">
              Did you mean <span className="text-gold">{didYouMean}</span>?
            </li>
          )}
          {items.map((s, i) => {
            const Icon = ICONS[s.kind];
            return (
              <li key={`${s.kind}-${s.label}-${i}`}>
                <button
                  type="button"
                  onClick={() => pick(s)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-white/[0.06] transition"
                >
                  <Icon className="text-gold shrink-0" />
                  <span className="min-w-0">
                    <span className="block truncate">{s.label}</span>
                    <span className="block truncate text-xs text-white/40">{s.hint}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
