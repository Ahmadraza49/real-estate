import { Link } from "react-router-dom";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaWhatsapp } from "react-icons/fa";
import Newsletter from "./Newsletter";
import { SOCIAL_LINKS, whatsappLink } from "../lib/config";

const YEAR = new Date().getFullYear();

// only the accounts that are actually configured get an icon
const socials = [
  { Icon: FaFacebookF, href: SOCIAL_LINKS.facebook, label: "Facebook" },
  { Icon: FaInstagram, href: SOCIAL_LINKS.instagram, label: "Instagram" },
  { Icon: FaLinkedinIn, href: SOCIAL_LINKS.linkedin, label: "LinkedIn" },
  { Icon: FaWhatsapp, href: whatsappLink(), label: "WhatsApp" },
].filter((s) => s.href);

export default function Footer() {
  return (
    <footer className="border-t border-white/10 mt-24 bg-panel/50">
      <div className="max-w-7xl mx-auto px-6 py-16 grid gap-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <h3 className="font-display text-2xl">
            <span className="gold-text">Aurum</span> Estates
          </h3>
          <p className="text-white/50 mt-4 max-w-sm leading-7">
            Premium homes, villas, apartments and plots, curated for people who want more than just a
            property.
          </p>
          {socials.length > 0 && (
            <div className="flex gap-3 mt-6">
              {socials.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="w-10 h-10 grid place-items-center rounded-full border border-white/10 hover:border-gold hover:text-gold transition"
                >
                  <Icon />
                </a>
              ))}
            </div>
          )}
          <div className="mt-8 max-w-sm"><Newsletter /></div>
        </div>

        <div>
          <h4 className="font-semibold mb-4">Explore</h4>
          <ul className="space-y-3 text-white/50">
            <li><Link to="/properties" className="hover:text-gold transition">All Properties</Link></li>
            <li><Link to="/properties?type=villa" className="hover:text-gold transition">Villas</Link></li>
            <li><Link to="/properties?type=apartment" className="hover:text-gold transition">Apartments</Link></li>
            <li><Link to="/properties?type=plot" className="hover:text-gold transition">Plots</Link></li>
            <li><Link to="/sell" className="hover:text-gold transition">Sell your property</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-4">Contact</h4>
          <ul className="space-y-3 text-white/50">
            <li>Blue Area, Islamabad</li>
            <li>+92 300 0000000</li>
            <li>info@aurumestates.com</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-white/40 text-sm">
        © {YEAR} Aurum Estates. All rights reserved.
      </div>
    </footer>
  );
}
