// Text-to-speech helpers: picks the most natural voice the browser has and speaks in short sentences.

export const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

// Higher score = more natural. Edge/Windows "Natural" and "Online" voices are neural and sound human.
const PREFERRED = [
  [/natural/i, 100],
  [/(aria|jenny|sonia|libby|ryan|guy|neerja|prabhat|clara|natasha)/i, 80],
  [/online/i, 60],
  [/google (uk|us) english/i, 50],
  [/(samantha|daniel|karen|moira|serena|ava|allison)/i, 45],
  [/google/i, 30],
];

function score(v) {
  if (!/^en/i.test(v.lang)) return -1;
  let s = 0;
  for (const [re, pts] of PREFERRED) if (re.test(v.name)) s = Math.max(s, pts);
  if (/en-(GB|IN|US)/i.test(v.lang)) s += 5; // clear, neutral accents
  if (/en-PK/i.test(v.lang)) s += 8;
  return s;
}

let chosen = null;
function pickVoice() {
  if (chosen) return chosen;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  chosen = voices.map((v) => [score(v), v]).filter(([s]) => s >= 0).sort((a, b) => b[0] - a[0])[0]?.[1] || null;
  return chosen;
}

if (canSpeak) {
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
    chosen = null;
    pickVoice();
  });
}

export function stopSpeaking() {
  if (canSpeak) window.speechSynthesis.cancel();
}

/** Speak sentence by sentence. Long single utterances get cut off in Chrome and sound monotone. */
export function speak(text) {
  if (!canSpeak) return;
  window.speechSynthesis.cancel();
  const sentences = text.match(/[^.!?]+[.!?]*/g) || [text];
  const voice = pickVoice();
  sentences
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((s) => {
      const u = new SpeechSynthesisUtterance(s);
      if (voice) {
        u.voice = voice;
        u.lang = voice.lang;
      } else {
        u.lang = "en-US";
      }
      u.rate = 0.95;
      u.pitch = 1;
      window.speechSynthesis.speak(u);
    });
}

const ORDINALS = ["first", "second", "third", "fourth"];
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

// "Rs 95 Lakh" -> "95 lakh rupees", "Rs 3.2 Crore" -> "3.2 crore rupees"
function priceToSpeech(label) {
  const m = label.match(/Rs\s*([\d.,]+)\s*(Crore|Lakh)?/i);
  if (!m) return label;
  return `${m[1]} ${m[2] ? `${m[2].toLowerCase()} ` : ""}rupees`;
}

const cleanReply = (text) =>
  text
    .replace(/\s*\([^)]*\)/g, "") // drop "(I read x as y)" asides
    .replace(/"/g, "")
    .replace(/Rs\s*([\d.,]+)\s*(Crore|Lakh)?/gi, (_, n, u) => `${n} ${u ? `${u.toLowerCase()} ` : ""}rupees`)
    .replace(/\b(\d+)\+ bed\b/g, "$1 or more bedroom")
    .replace(/:\s*$/, ".")
    .replace(/\s+/g, " ")
    .trim();

const numberWord = (n) => (n >= 0 && n <= 10 ? WORDS[n] : String(n));

/** Turn the chatbot JSON answer into a short, professional spoken script. */
export function spokenAnswer(d) {
  const props = d.properties || [];
  const parts = [];

  const total = d.reply.match(/I found (\d+)/i);
  if (props.length && total) {
    const n = Number(total[1]);
    parts.push(cleanReply(d.reply).replace(/^I found \d+/i, `I found ${numberWord(n)}`).replace(/\s*Here (is|are)( the top 4)?\.?$/i, ""));
    if (n > props.length) parts.push(`Here are the top ${numberWord(props.length)}.`);
  } else {
    parts.push(cleanReply(d.reply));
  }

  props.forEach((p, i) => {
    const place = p.address && p.address !== p.city ? `${p.address}` : p.city;
    const beds = p.bedrooms ? `, with ${numberWord(p.bedrooms)} bedroom${p.bedrooms > 1 ? "s" : ""}` : "";
    const lead = props.length > 1 ? `The ${ORDINALS[i] || "next"} is` : "It is";
    parts.push(`${lead} ${p.title}, located in ${place}${beds}, listed at ${priceToSpeech(p.priceLabel)}.`);
  });

  if (props.length) parts.push("You can tap any listing on screen for full details, or ask me to refine by budget or city.");
  return parts.join(" ");
}
