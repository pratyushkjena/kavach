// Kavach app: setup → listen to a call → warn by voice → answer "was that real?"
const $ = id => document.getElementById(id);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const RANK = { safe: 0, caution: 1, danger: 2 };

const store = {
  get(k, d) { try { const v = localStorage.getItem("kavach." + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("kavach." + k, JSON.stringify(v)); } catch {} }
};

const S = {
  lang: store.get("lang", null),
  contact: store.get("contact", null),
  engine: new KavachEngine(),
  mode: null,            // "live" | "demo" | null
  level: "safe",
  speaking: false,
  rec: null,
  repeatTimer: null,
  lowConf: 0,
  lastNoiseSay: 0,
  askRetried: false
};

const t = () => T[S.lang || "hi"];

// ---------- screens ----------
function show(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.toggle("active", s.id === id));
  window.scrollTo(0, 0);
}
function setLevel(level) {
  document.body.dataset.level = level;
}

// ---------- speech out ----------
let voices = [];
function loadVoices() { voices = speechSynthesis.getVoices(); }
if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

function voiceFor(code) {
  const base = code.split("-")[0];
  return voices.find(v => v.lang === code) || voices.find(v => v.lang.replace("_", "-").startsWith(base));
}

// Speak text in a BCP-47 language. If the device has no voice for Tamil/Bengali,
// fall back to the English line so the user still hears the warning.
function speak(text, code, { rate = 0.9, volume = 1, fallback = null } = {}) {
  return new Promise(resolve => {
    if (!("speechSynthesis" in window)) return resolve();
    let v = voiceFor(code);
    if (!v && fallback) { text = fallback; code = "en-IN"; v = voiceFor("en-IN"); }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = code; if (v) u.voice = v; u.rate = rate; u.volume = volume;
    S.talk = (S.talk || 0) + 1; S.speaking = true;
    let finished = false;
    const done = () => {
      if (finished) return; finished = true; clearTimeout(guard);
      setTimeout(() => { S.talk--; if (S.talk <= 0) { S.talk = 0; S.speaking = false; } }, 400);
      resolve();
    };
    const guard = setTimeout(done, 2500 + text.length * 110); // Chrome sometimes drops onend
    u.onend = done; u.onerror = done;
    speechSynthesis.speak(u);
  });
}
// Speak a UI string in the user's language (English fallback if no voice).
function say(key, opts = {}) {
  const txt = typeof key === "function" ? key(t()) : t()[key];
  const en = typeof key === "function" ? key(T.en) : T.en[key];
  return speak(txt, LANGS[S.lang || "hi"].tts, { ...opts, fallback: en });
}

// ---------- speech in ----------
function listenOnce(code, ms = 7000) {
  return new Promise(resolve => {
    if (!SR) return resolve(null);
    const r = new SR(); r.lang = code; r.interimResults = false; r.maxAlternatives = 1;
    let got = null;
    r.onresult = e => { got = { text: e.results[0][0].transcript, confidence: e.results[0][0].confidence }; };
    r.onend = () => { clearTimeout(timer); resolve(got); };
    r.onerror = () => {};
    const timer = setTimeout(() => { try { r.stop(); } catch {} }, ms);
    try { r.start(); } catch { resolve(null); }
  });
}
function matches(text, list) {
  const n = " " + text.toLowerCase() + " ";
  return list.some(w => n.includes(w.toLowerCase()));
}

// ---------- setup: language ----------
async function start() {
  show("s-lang");
  await speak(T.hi.welcome, "hi-IN", { fallback: T.en.welcome });
  const heard = await listenOnce("hi-IN", 6000);
  if (!heard || S.lang) return;
  const x = heard.text.toLowerCase();
  if (/तमिल|tamil|தமிழ்/.test(x)) chooseLang("ta");
  else if (/बांग्ला|बंगाली|bangla|bengali|বাংলা/.test(x)) chooseLang("bn");
  else if (/english|इंग्लिश|अंग्रेजी|अंग्रेज़ी/.test(x)) chooseLang("en");
  else if (/हिंदी|हिन्दी|hindi/.test(x)) chooseLang("hi");
}

function chooseLang(code) {
  S.lang = code; store.set("lang", code);
  document.documentElement.lang = code;
  applyText();
  if (S.contact) return goHome();
  setupContact();
}

// ---------- setup: trusted contact ----------
function digitsOf(text) {
  const map = { "०":0,"१":1,"२":2,"३":3,"४":4,"५":5,"६":6,"७":7,"८":8,"९":9,"০":0,"১":1,"২":2,"৩":3,"৪":4,"৫":5,"৬":6,"৭":7,"৮":8,"৯":9 };
  return text.replace(/[०-९০-৯]/g, d => map[d]).replace(/\D/g, "");
}
async function setupContact() {
  show("s-contact");
  $("contact-q").textContent = t().contactAsk;
  for (let attempt = 0; attempt < 2; attempt++) {
    await say("contactAsk");
    const heard = await listenOnce(LANGS[S.lang].stt, 9000);
    if (!heard) continue;
    const number = digitsOf(heard.text).slice(-10);
    const name = heard.text.replace(/[\d०-९০-৯+\-,]/g, "").trim() || "Family";
    $("c-name").value = name; $("c-number").value = number;
    await speak(`${name}, ${number.split("").join(" ")}. ${t().correct}`, LANGS[S.lang].tts, { fallback: `${name}, ${number.split("").join(" ")}. ${T.en.correct}` });
    const yn = await listenOnce(LANGS[S.lang].stt, 5000);
    if (yn && matches(yn.text, t().yes) && !matches(yn.text, t().no)) return saveContact();
  }
  // Voice didn't work: the typed fields stay on screen as a fallback.
}
function saveContact() {
  const number = digitsOf($("c-number").value);
  S.contact = { name: $("c-name").value.trim() || "Family", number };
  store.set("contact", S.contact);
  goHome();
}

// ---------- home ----------
function goHome() {
  stopCall(false);
  setLevel("safe");
  show("s-home");
  $("home-ready").textContent = t().ready;
  $("home-contact").textContent = S.contact && S.contact.number ? `🛡️ ${S.contact.name} · ${S.contact.number}` : "";
}

// ---------- the call ----------
function beginCall(mode) {
  S.engine.reset(); S.mode = mode; S.level = "safe"; S.lowConf = 0;
  setLevel("safe");
  $("transcript").innerHTML = "";
  $("ear").hidden = true;
  $("family-btn").hidden = true;
  renderResult({ score: 0, level: "safe", reasons: [] });
  show("s-call");
  clearInterval(S.repeatTimer);
  S.repeatTimer = setInterval(() => {
    if (S.mode && S.level === "danger" && !S.speaking) warn("danger", S.engine.evaluate().reasons);
  }, 10000);
}

function addLine(text, cls) {
  const p = document.createElement("p");
  p.className = cls; p.textContent = text;
  const box = $("transcript"); box.appendChild(p);
  while (box.children.length > 6) box.removeChild(box.firstChild);
  return p;
}

function renderResult(res) {
  setLevel(res.level);
  $("level-label").textContent = t()[res.level];
  $("score-fill").style.width = res.score + "%";
  $("score-num").textContent = res.score;
  const top = res.reasons[0];
  $("reason").textContent = top ? `${ICONS[top]}  ${t().reasons[top]}` : "";
}

function dangerText(lang, reasons) {
  const L = T[lang];
  const key = reasons.find(r => L.tip[r]);
  return [L.dangerStart, key ? L.tip[key] : "", L.dangerEnd].filter(Boolean).join(" ");
}

function warn(level, reasons) {
  const code = LANGS[S.lang].tts;
  if (level === "caution") {
    navigator.vibrate && navigator.vibrate([200, 150, 200]);
    return speak(t().cautionSay, code, { rate: 0.85, volume: 0.7, fallback: T.en.cautionSay });
  }
  navigator.vibrate && navigator.vibrate([400, 150, 400, 150, 400]);
  return speak(dangerText(S.lang, reasons), code, { rate: 0.9, volume: 1, fallback: dangerText("en", reasons) });
}

// Handle a new verdict; resolves after any spoken warning finishes.
async function onResult(res) {
  renderResult(res);
  const rose = RANK[res.level] > RANK[S.level];
  S.level = res.level;
  if (res.level === "danger") $("family-btn").hidden = !(S.contact && S.contact.number);
  if (rose) await warn(res.level, res.reasons);
}

async function heardLine(text, confidence) {
  addLine(text, "line");
  if (isFalseAlarm(text)) {
    const res = S.engine.markFalseAlarm();
    renderResult(res); S.level = res.level;
    logFalseAlarm();
    return say("falseAlarmSay");
  }
  return onResult(S.engine.add(text, confidence));
}

// Live mode: listen to the speakerphone through the mic.
function startLive() {
  if (!SR) { alert("Speech recognition needs Chrome or Edge. You can type lines below instead."); beginCall("live"); return; }
  beginCall("live");
  $("call-title").textContent = t().listening;
  const r = new SR();
  r.lang = LANGS[S.lang].stt; r.continuous = true; r.interimResults = true;
  let interimEl = null;
  r.onresult = e => {
    if (S.speaking) return; // don't score Kavach's own warning
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const alt = e.results[i][0];
      if (!e.results[i].isFinal) {
        if (!interimEl) interimEl = addLine("", "line interim");
        interimEl.textContent = alt.transcript;
        continue;
      }
      if (interimEl) { interimEl.remove(); interimEl = null; }
      const c = alt.confidence;
      if (c > 0 && c < 0.6) S.lowConf++; else S.lowConf = 0;
      $("ear").hidden = S.lowConf < 3;
      if (S.lowConf >= 3 && Date.now() - S.lastNoiseSay > 20000) { S.lastNoiseSay = Date.now(); say("noise"); }
      heardLine(alt.transcript, c);
    }
  };
  r.onerror = () => {};
  r.onend = () => { if (S.mode === "live") try { r.start(); } catch {} };
  S.rec = r;
  try { r.start(); } catch {}
}

// Demo mode: play a sample call with text-to-speech and feed each line to the engine
// as soon as it has been spoken, just like a speech-to-text result would arrive.
async function startDemo(demo) {
  beginCall("demo");
  $("call-title").textContent = demo.title;
  for (const line of demo.lines) {
    if (S.mode !== "demo") return;
    const el = addLine(line.s, "line interim caller");
    await speak(line.s, line.v, { rate: 1, volume: 0.9 });
    if (S.mode !== "demo") return;
    el.classList.remove("interim");
    await onResult(S.engine.add(line.s, 0.92));
  }
  setTimeout(() => { if (S.mode === "demo") endCall(); }, 1200);
}

function stopCall(toAfter = true) {
  const was = S.mode;
  S.mode = null;
  clearInterval(S.repeatTimer);
  if (S.rec) { try { S.rec.stop(); } catch {} S.rec = null; }
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  S.speaking = false; S.talk = 0;
  if (was && toAfter) afterCall();
}
function endCall() { stopCall(true); }

// ---------- after the call ----------
function afterCall() {
  const sum = S.engine.summary();
  store.set("last", { t: Date.now(), level: sum.level, reasons: sum.reasons }); // no transcript, no audio
  S.askRetried = false;
  setLevel(sum.level);
  show("s-after");
  $("after-verdict").textContent = `${{ danger: "🚨", caution: "⚠️", safe: "🛡️" }[sum.level]}  ${t()[sum.level]}`;
  $("after-hint").textContent = t().askHint;
  $("answer").textContent = "";
  $("report-links").hidden = true;
}

function verdictText(L) {
  const sum = S.engine.summary();
  const r = sum.reasons.slice(0, 2).map(id => L.reasons[id]);
  const parts = [L.verdict[sum.level]];
  if (r.length) parts.push(`${L.because} ${r.join(` ${L.and} `)}.`);
  parts.push(sum.level === "safe" ? L.safeAction : L.action);
  return parts.join(" ");
}
async function answerVerdict() {
  $("answer").textContent = verdictText(t());
  await speak(verdictText(t()), LANGS[S.lang].tts, { fallback: verdictText(T.en) });
}
async function doReport() {
  $("answer").textContent = t().reportSay;
  $("report-links").hidden = false;
  await say("reportSay");
  window.location.href = "tel:1930";
}
async function tellFamily() {
  const msg = "Kavach alert: suspicious call in progress, please call now.";
  const num = S.contact && S.contact.number ? S.contact.number : "";
  say("familySay");
  const to = num.length === 10 ? "91" + num : num;
  window.open(`https://wa.me/${to}?text=${encodeURIComponent(msg)}`, "_blank");
}
async function ask() {
  $("ask-btn").classList.add("on");
  const heard = await listenOnce(LANGS[S.lang].stt, 7000);
  $("ask-btn").classList.remove("on");
  if (!heard) return misheard();
  $("asked").textContent = `“${heard.text}”`;
  const x = heard.text;
  if (matches(x, INTENTS.report)) return doReport();
  if (matches(x, INTENTS.family)) return tellFamily();
  if (matches(x, INTENTS.falseAlarm)) { S.engine.markFalseAlarm(); logFalseAlarm(); await say("falseAlarmSay"); return afterCall(); }
  if (matches(x, INTENTS.verdict)) return answerVerdict();
  return misheard();
}
async function misheard() {
  if (!S.askRetried) { S.askRetried = true; await say("sorry"); return ask(); }
  $("fallback").classList.add("pulse");
}
function logFalseAlarm() {
  const log = store.get("falseAlarms", []); log.push(Date.now()); store.set("falseAlarms", log.slice(-50));
}

// ---------- text ----------
function applyText() {
  const L = t();
  $("listen-btn").textContent = "🎧  " + L.listen;
  $("demo-head").textContent = L.demo;
  $("stop-btn").textContent = "📵  " + L.stop;
  $("call-title").textContent = L.listening;
}

// ---------- wire up ----------
function init() {
  // Privacy: forget the last-call summary after 24 hours.
  const last = store.get("last", null);
  if (last && Date.now() - last.t > 86400000) store.set("last", null);

  $("start-btn").onclick = () => S.lang ? (applyText(), S.contact ? goHome() : setupContact()) : start();
  document.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => chooseLang(b.dataset.lang));
  $("c-save").onclick = saveContact;
  $("c-skip").onclick = () => { S.contact = { name: "", number: "" }; store.set("contact", S.contact); goHome(); };
  $("listen-btn").onclick = startLive;
  $("stop-btn").onclick = endCall;
  $("family-btn").onclick = tellFamily;
  $("ask-btn").onclick = ask;
  $("fb-real").onclick = answerVerdict;
  $("fb-report").onclick = doReport;
  $("fb-family").onclick = tellFamily;
  $("home-btn").onclick = goHome;
  $("change-lang").onclick = () => { S.lang = null; store.set("lang", null); S.contact = null; store.set("contact", null); show("s-lang"); };
  $("type-form").onsubmit = e => { e.preventDefault(); const v = $("type-in").value.trim(); if (v) { heardLine(v, null); $("type-in").value = ""; } };

  const list = $("demo-list");
  DEMOS.forEach(d => {
    const b = document.createElement("button");
    b.className = "demo"; b.innerHTML = `<b>${d.id.toUpperCase()}</b> ${d.title}`;
    b.onclick = () => startDemo(d);
    list.appendChild(b);
  });
  if (S.lang) applyText();
  if (!SR) $("no-sr").hidden = false;
}
init();
