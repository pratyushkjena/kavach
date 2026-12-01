// Kavach scam-signal engine. Runs fully on-device: no network, no keys.
// Every sentence is checked against the keyword lists of ALL languages
// (Hindi, Hinglish, Tamil, Bengali, English), so code-mixed speech still matches.

const SIGNALS = [
  { id: "otp", points: 30, words: [
    "otp", "o t p", "o.t.p", "one time password", "ओटीपी", "ओ टी पी", "ஓடிபி", "ওটিপি",
    // A bare "pin" is not enough ("pin code" is harmless); only a request for one counts.
    "pin batao", "pin bataiye", "pin bata do", "pin bolo", "pin number", "upi pin", "atm pin",
    "enter pin", "enter your pin", "your pin", "pin enter",
    "पिन बताओ", "पिन बताइए", "पिन बता दीजिए", "पिन बोलिए", "पिन नंबर", "यूपीआई पिन", "एटीएम पिन", "पिन डाल",
    "பின் நம்பர்", "pin sollunga", "পিন নম্বর", "পিন বলুন", "cvv", "सीवीवी", "card number", "कार्ड नंबर", "कार्ड का नंबर",
    "card ka number", "கார்டு நம்பர்", "কার্ড নম্বর", "password", "पासवर्ड"
  ]},
  { id: "money", points: 30, words: [
    "upi", "यूपीआई", "safe account", "सेफ अकाउंट", "सुरक्षित खाते", "सुरक्षित खाता", "surakshit khata",
    "transfer", "ट्रांसफर", "paise bhej", "पैसे भेज", "पैसे ट्रांसफर", "send money", "send the money",
    "payment", "पेमेंट", "google pay", "phonepe", "phone pe", "paytm", "गूगल पे", "फोनपे",
    "panam anuppu", "பணம் அனுப்ப", "பணம் செலுத்த", "payment pannunga", "pay pannunga",
    "টাকা পাঠান", "টাকা পাঠিয়ে", "taka pathan", "fine bharo", "जुर्माना", "fine pay", "deposit"
  ]},
  { id: "remote", points: 30, words: [
    "anydesk", "any desk", "एनीडेस्क", "एनी डेस्क", "teamviewer", "team viewer", "टीमव्यूअर",
    "quicksupport", "quick support", "screen share", "स्क्रीन शेयर", "rustdesk", "apk"
  ]},
  { id: "authority", points: 25, words: [
    "police", "पुलिस", "पोलिस", "cbi", "सीबीआई", "c b i", "customs", "कस्टम", "rbi", "आरबीआई",
    "trai", "ट्राई", "crime branch", "क्राइम ब्रांच", "narcotics", "नारकोटिक्स", "enforcement directorate",
    "income tax officer", "inspector", "इंस्पेक्टर", "காவல்", "போலீஸ்", "சுங்க", "கஸ்டம்ஸ்",
    "পুলিশ", "কাস্টমস", "সিবিআই", "head office se", "हेड ऑफिस से", "cyber cell", "साइबर सेल"
  ]},
  { id: "threat", points: 25, words: [
    "arrest", "अरेस्ट", "गिरफ्तार", "गिरफ़्तार", "giraftaar", "giraftar", "warrant", "वारंट",
    "jail", "जेल", "fir", "एफआईआर", "legal action", "court case", "கைது", "சிறை", "গ্রেফতার", "জেল",
    "account block", "अकाउंट ब्लॉक", "account band", "अकाउंट बंद", "खाता बंद", "account freeze",
    "illegal", "drugs", "ड्रग्स", "police case", "case aagum", "case होगा", "case hoga"
  ]},
  { id: "secrecy", points: 20, words: [
    "kisi ko mat batana", "किसी को मत बताना", "किसी को मत बताइए", "किसी को नहीं बताना", "kisi ko nahi batana",
    "tell no one", "don't tell anyone", "do not tell anyone", "dont tell anyone",
    "call mat kaatna", "कॉल मत काटना", "फोन मत काटना", "फ़ोन मत काटना", "call mat katna", "phone mat kaatna",
    "don't hang up", "do not hang up", "dont hang up", "disconnect mat",
    "yaarukitayum sollatheenga", "யாரிடமும் சொல்ல", "call cut pannatheenga", "கட் பண்ணாதீங்க",
    "কাউকে বলবেন না", "কল কাটবেন না"
  ]},
  { id: "urgency", points: 10, words: [
    "abhi", "अभी", "turant", "तुरंत", "immediately", "right now", "within 2 hours", "within two hours",
    "2 ghante", "do ghante", "दो घंटे", "2 घंटे", "आज रात", "aaj raat", "udane", "உடனே", "இப்போதே",
    "এখনই", "তাড়াতাড়ি", "jaldi", "जल्दी"
  ]}
];

// Phrases the user says to mark a false alarm ("It's my bank, it's fine").
const FALSE_ALARM = [
  "mera bank hai", "मेरा बैंक है", "मेरा बैंक", "my bank", "it's fine", "it is fine", "yeh theek hai",
  "என் வங்கி", "আমার ব্যাংক"
];

function normalize(text) {
  return " " + text.toLowerCase().replace(/[।,.!?;:"'()\-]/g, " ").replace(/\s+/g, " ").trim() + " ";
}

function hasWord(norm, w) {
  const nw = normalize(w).trim();
  // Latin-script words need word boundaries ("pin" must not match "shopping");
  // Indic scripts are matched as substrings because STT spacing varies.
  if (/^[a-z0-9 .']+$/.test(nw)) return norm.includes(" " + nw + " ");
  return norm.includes(nw);
}

// Signals found in one sentence.
function signalsIn(text) {
  const norm = normalize(text);
  return SIGNALS.filter(s => s.words.some(w => hasWord(norm, w))).map(s => s.id);
}

function isFalseAlarm(text) {
  const norm = normalize(text);
  return FALSE_ALARM.some(w => hasWord(norm, w));
}

class KavachEngine {
  constructor() { this.reset(); }

  reset() {
    this.segments = [];      // {t, text, clear, signals}
    this.falseAlarm = false;
    this.peak = 0;
    this.peakReasons = [];
  }

  // Add one recognised sentence. `confidence` is the STT confidence (0..1, or null if unknown).
  add(text, confidence = null) {
    const clear = confidence === null || confidence === 0 || confidence >= 0.6;
    const seg = { t: Date.now(), text, clear, signals: signalsIn(text) };
    this.segments.push(seg);
    return this.evaluate();
  }

  markFalseAlarm() { this.falseAlarm = true; return this.evaluate(); }

  // Score the last 60 seconds. A signal counts if it was heard in a clear
  // segment, or at least twice in unclear ones (so noise can't raise Danger).
  evaluate() {
    const cutoff = Date.now() - 60000;
    const recent = this.segments.filter(s => s.t >= cutoff);
    const clearHits = new Set(), unclearCount = {};
    for (const s of recent) for (const id of s.signals) {
      if (s.clear) clearHits.add(id);
      else unclearCount[id] = (unclearCount[id] || 0) + 1;
    }
    for (const [id, n] of Object.entries(unclearCount)) if (n >= 2) clearHits.add(id);

    const hits = SIGNALS.filter(s => clearHits.has(s.id)); // already ordered by weight
    let score = Math.min(100, hits.reduce((a, s) => a + s.points, 0));
    if (this.falseAlarm) score = Math.min(score, 69);
    const level = score >= 70 ? "danger" : score >= 40 ? "caution" : "safe";
    const reasons = hits.map(s => s.id);
    if (score >= this.peak) { this.peak = score; this.peakReasons = reasons; }
    return { score, level, reasons };
  }

  summary() {
    const score = this.peak;
    return { score, level: score >= 70 ? "danger" : score >= 40 ? "caution" : "safe", reasons: this.peakReasons };
  }
}

if (typeof module !== "undefined") module.exports = { KavachEngine, signalsIn, isFalseAlarm };
