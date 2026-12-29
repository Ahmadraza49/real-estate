import { FaWhatsapp } from "react-icons/fa";
import { whatsappLink } from "../lib/config";

export default function WhatsAppButton() {
  const href = whatsappLink();
  if (!href) return null; // no number configured
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-24 right-6 z-[70] w-14 h-14 rounded-full bg-[#25D366] text-white grid place-items-center shadow-lg shadow-black/40 hover:scale-105 transition"
    >
      <FaWhatsapp size={28} />
    </a>
  );
}
