import { FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaClock } from "react-icons/fa";
import InquiryForm from "../components/InquiryForm";
import { Reveal } from "../components/ui";

const info = [
  { icon: FaMapMarkerAlt, title: "Office", text: "Blue Area, Islamabad, Pakistan" },
  { icon: FaPhoneAlt, title: "Phone", text: "+92 300 0000000" },
  { icon: FaEnvelope, title: "Email", text: "info@aurumestates.com" },
  { icon: FaClock, title: "Hours", text: "Mon - Sat, 9am - 7pm" },
];

export default function Contact() {
  return (
    <div className="max-w-7xl mx-auto px-6 pt-36 pb-12 min-h-screen">
      <Reveal>
        <span className="text-gold text-sm tracking-[0.3em] uppercase">Get in touch</span>
        <h1 className="font-display text-4xl md:text-6xl mt-3 max-w-2xl">
          Let&apos;s find your <span className="gold-text">perfect property</span>
        </h1>
      </Reveal>

      <div className="grid lg:grid-cols-2 gap-12 mt-14">
        <div className="grid sm:grid-cols-2 gap-5 content-start">
          {info.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.1}>
              <div className="glass rounded-3xl p-6 h-full hover:border-gold/50 transition">
                <Icon className="text-gold text-xl" />
                <h3 className="font-semibold mt-4">{title}</h3>
                <p className="text-white/50 text-sm mt-1">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.2}>
          <div className="glass rounded-3xl p-8">
            <h2 className="font-display text-2xl mb-6">Send us a message</h2>
            <InquiryForm />
          </div>
        </Reveal>
      </div>
    </div>
  );
}
