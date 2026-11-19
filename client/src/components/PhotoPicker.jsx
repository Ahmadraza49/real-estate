import { useRef, useState } from "react";
import { FaCamera, FaTimes } from "react-icons/fa";

const MAX_PHOTOS = 6;
const MAX_SIDE = 1100;

// Shrinks a photo in the browser so uploads stay small and fast (a phone photo is often 5 MB+).
function compress(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read that image"));
    };
    img.src = url;
  });
}

export default function PhotoPicker({ photos, onChange }) {
  const input = useRef(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const add = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    setError("");
    const images = files.filter((f) => f.type.startsWith("image/"));
    if (images.length < files.length) setError("Only image files are allowed.");
    const room = MAX_PHOTOS - photos.length;
    if (images.length > room) setError(`You can add up to ${MAX_PHOTOS} photos.`);
    setBusy(true);
    try {
      const added = await Promise.all(images.slice(0, room).map(compress));
      onChange([...photos, ...added]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <label className="text-sm text-white/60 mb-2 block">
        Photos <span className="text-white/40">(optional, up to {MAX_PHOTOS})</span>
      </label>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {photos.map((src, i) => (
          <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-white/10">
            <img src={src} alt={`Property photo ${i + 1}`} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(photos.filter((_, j) => j !== i))}
              aria-label={`Remove photo ${i + 1}`}
              className="absolute top-1.5 right-1.5 w-6 h-6 grid place-items-center rounded-full bg-black/70 hover:bg-red-500 text-xs"
            >
              <FaTimes />
            </button>
          </div>
        ))}
        {photos.length < MAX_PHOTOS && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy}
            className="aspect-square rounded-xl border border-dashed border-white/25 hover:border-gold hover:text-gold transition grid place-items-center text-white/50 text-xs"
          >
            <span className="grid place-items-center gap-2">
              <FaCamera className="text-xl" />
              {busy ? "Processing..." : "Add photos"}
            </span>
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={add} />
      {error && <p className="text-red-400 text-sm mt-2" role="alert">{error}</p>}
    </div>
  );
}
