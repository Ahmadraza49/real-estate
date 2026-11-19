import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FaRobot, FaTimes, FaPaperPlane, FaMicrophone, FaStop, FaVolumeUp, FaVolumeMute } from "react-icons/fa";
import { api } from "../lib/api";
import { canSpeak, speak, spokenAnswer, stopSpeaking } from "../lib/speech";

const SpeechRecognition = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

const START = {
  from: "bot",
  text: 'Hi! I\'m your property assistant. Ask me like "3 bed house in Lahore under 5 crore" or "plot in Bahawalpur".',
  suggestions: ["Houses in Lahore", "Plots in Bahawalpur", "Apartment under 2 crore", "Luxury villa"],
};

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([START]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);
  const recRef = useRef(null);
  const [listening, setListening] = useState(false);
  const [voiceReply, setVoiceReply] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const voiceReplyRef = useRef(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, busy, open]);

  useEffect(() => {
    voiceReplyRef.current = voiceReply;
    if (!voiceReply && canSpeak) window.speechSynthesis.cancel();
  }, [voiceReply]);

  // stop mic and speech when the panel closes or the page unmounts
  useEffect(() => {
    if (!open) {
      recRef.current?.abort();
      if (canSpeak) window.speechSynthesis.cancel();
    }
  }, [open]);
  useEffect(() => () => {
    recRef.current?.abort();
    if (canSpeak) window.speechSynthesis.cancel();
  }, []);

  const toggleMic = () => {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    setVoiceError("");
    // bot must be silent while the user speaks, or the mic picks up the bot's voice
    if (canSpeak) window.speechSynthesis.cancel();
    const rec = new SpeechRecognition();
    rec.lang = "en-PK";
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    let finalText = "";
    rec.onresult = (e) => {
      const text = Array.from(e.results).map((r) => r[0].transcript).join(" ");
      setInput(text);
      finalText = text;
    };
    rec.onerror = (e) => {
      const msgs = {
        "not-allowed": "Microphone permission denied. Allow it in the browser address bar.",
        "service-not-allowed": "Microphone permission denied. Allow it in the browser address bar.",
        "no-speech": "I didn't hear anything. Try again.",
        "audio-capture": "No microphone found.",
        network: "Voice needs an internet connection.",
      };
      if (e.error !== "aborted") setVoiceError(msgs[e.error] || "Voice input failed. Try again.");
    };
    rec.onend = () => {
      setListening(false);
      recRef.current = null;
      if (finalText.trim()) send(finalText, true); // asked by voice -> answer by voice
    };
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  const send = async (text, viaVoice = false) => {
    const message = text.trim();
    if (!message || busy) return;
    if (canSpeak) window.speechSynthesis.cancel(); // stop any reply still being read out
    setInput("");
    setMsgs((m) => [...m, { from: "user", text: message }]);
    setBusy(true);
    try {
      const d = await api("/chat", { method: "POST", body: { message } });
      setMsgs((m) => [...m, { from: "bot", ...d, text: d.reply }]);
      if ((viaVoice || voiceReplyRef.current) && !recRef.current) speak(spokenAnswer(d)); // never talk over the mic
    } catch (e) {
      setMsgs((m) => [...m, { from: "bot", text: e.message }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close assistant" : "Open property assistant"}
        className="fixed bottom-6 right-6 z-[70] w-14 h-14 rounded-full bg-gold text-black grid place-items-center shadow-lg shadow-gold/30 hover:scale-105 transition"
      >
        {open ? <FaTimes /> : <FaRobot size={22} />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-[70] w-[calc(100vw-3rem)] max-w-sm h-[32rem] max-h-[70vh] flex flex-col rounded-3xl border border-white/10 bg-panel shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-white/10 flex items-center gap-3">
              <FaRobot className="text-gold" />
              <div>
                <p className="font-display text-lg leading-none">Aurum Assistant</p>
                <p className="text-xs text-white/50 mt-1">Search properties by chatting</p>
              </div>
              {canSpeak && (
                <button
                  onClick={() => setVoiceReply((v) => !v)}
                  aria-pressed={voiceReply}
                  aria-label={voiceReply ? "Turn off spoken replies" : "Turn on spoken replies"}
                  title={voiceReply ? "Spoken replies on" : "Spoken replies off"}
                  className={`ml-auto w-9 h-9 grid place-items-center rounded-full border transition ${voiceReply ? "bg-gold text-black border-gold" : "border-white/15 hover:border-gold"}`}
                >
                  {voiceReply ? <FaVolumeUp /> : <FaVolumeMute />}
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {msgs.map((m, i) => (
                <div key={i} className={m.from === "user" ? "flex justify-end" : ""}>
                  <div className={`max-w-[90%] ${m.from === "user" ? "" : "w-full"}`}>
                    <p
                      className={`rounded-2xl px-4 py-2.5 text-sm ${
                        m.from === "user" ? "bg-gold text-black rounded-br-sm" : "bg-white/[0.07] rounded-bl-sm"
                      }`}
                    >
                      {m.text}
                    </p>

                    {m.properties?.map((p) => (
                      <Link
                        key={p._id}
                        to={`/properties/${p._id}`}
                        onClick={() => setOpen(false)}
                        className="mt-2 flex gap-3 rounded-2xl border border-white/10 hover:border-gold/60 p-2 transition"
                      >
                        <img src={p.image} alt="" className="w-16 h-16 rounded-xl object-cover" loading="lazy" />
                        <div className="min-w-0 text-sm">
                          <p className="truncate font-medium">{p.title}</p>
                          <p className="text-white/50 truncate text-xs">{p.address}</p>
                          <p className="text-gold mt-1">{p.priceLabel}</p>
                        </div>
                      </Link>
                    ))}

                    {m.link && (
                      <Link to={m.link.to} onClick={() => setOpen(false)} className="inline-block mt-2 text-gold text-sm underline">
                        {m.link.label}
                      </Link>
                    )}

                    {m.suggestions?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {m.suggestions.map((s) => (
                          <button
                            key={s}
                            onClick={() => send(s)}
                            className="text-xs px-3 py-1.5 rounded-full border border-white/15 hover:border-gold transition"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {busy && <p className="text-white/50 text-sm px-2">Typing...</p>}
              <div ref={endRef} />
            </div>

            {voiceError && <p className="px-4 pb-1 text-xs text-red-400" role="alert">{voiceError}</p>}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="p-3 border-t border-white/10 flex gap-2"
            >
              {SpeechRecognition && (
                <button
                  type="button"
                  onClick={toggleMic}
                  aria-label={listening ? "Stop listening" : "Speak your search"}
                  title={listening ? "Stop" : "Speak"}
                  className={`shrink-0 w-11 grid place-items-center rounded-xl border transition ${
                    listening ? "bg-red-500 border-red-500 text-white animate-pulse" : "border-white/15 hover:border-gold"
                  }`}
                >
                  {listening ? <FaStop /> : <FaMicrophone />}
                </button>
              )}
              <input
                className="input !py-2.5"
                placeholder={listening ? "Listening..." : "e.g. 2 bed flat in Karachi"}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={300}
              />
              <button className="btn-gold !px-4" aria-label="Send" disabled={busy}>
                <FaPaperPlane />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
