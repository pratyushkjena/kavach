// All spoken and on-screen text, in Hindi, Tamil, Bengali and English.
const LANGS = {
  hi: { name: "हिंदी", stt: "hi-IN", tts: "hi-IN" },
  ta: { name: "தமிழ்", stt: "ta-IN", tts: "ta-IN" },
  bn: { name: "বাংলা", stt: "bn-IN", tts: "bn-IN" },
  en: { name: "English", stt: "en-IN", tts: "en-IN" }
};

const T = {
  hi: {
    welcome: "नमस्ते, मैं कवच हूँ। आप किस भाषा में बात करेंगे?",
    contactAsk: "किसी अपने का नाम और नंबर बोलिए।",
    correct: "सही है?",
    ready: "कवच तैयार है। कॉल आए तो स्पीकर पर डालिए और 'कॉल सुनो' दबाइए।",
    listen: "कॉल सुनो", demo: "डेमो कॉल", stop: "कॉल खत्म",
    listening: "सुन रहा हूँ…",
    safe: "सुरक्षित", caution: "सावधान", danger: "खतरा",
    cautionSay: "ध्यान रखिए। OTP या पैसे की बात हो तो कॉल काट दीजिए।",
    dangerStart: "यह कॉल फ्रॉड लग रही है।", dangerEnd: "अभी कॉल काट दीजिए।",
    tip: { otp: "कोई भी बैंक OTP नहीं माँगता।", authority: "पुलिस कभी फ़ोन पर पैसे नहीं माँगती।", threat: "पुलिस कभी फ़ोन पर पैसे नहीं माँगती।", money: "अनजान को पैसे मत भेजिए।", remote: "कोई ऐप डाउनलोड मत कीजिए।" },
    noise: "साफ़ सुनाई नहीं दे रहा, फ़ोन पास लाइए।",
    sorry: "माफ़ कीजिए, फिर से बोलिए?",
    askHint: "माइक दबाकर पूछिए: “क्या वह कॉल असली थी?”",
    verdict: { danger: "वह कॉल फ्रॉड थी।", caution: "वह कॉल संदिग्ध थी।", safe: "वह कॉल सुरक्षित लग रही थी।" },
    because: "वजह:", and: "और",
    action: "1930 पर रिपोर्ट कीजिए।", safeAction: "फिर भी OTP या PIN कभी किसी को मत बताइए।",
    reportSay: "1930 डायल कर रहा हूँ। आप cybercrime.gov.in पर भी शिकायत कर सकते हैं।",
    familySay: "आपके परिवार को संदेश भेज रहा हूँ।",
    falseAlarmSay: "ठीक है, मैंने चेतावनी कम कर दी है।",
    reasons: { otp: "OTP / PIN माँगा गया", money: "पैसे या UPI ट्रांसफर की माँग", remote: "AnyDesk जैसा ऐप माँगा", authority: "पुलिस / CBI / अधिकारी बनकर बात", threat: "गिरफ़्तारी या अकाउंट बंद की धमकी", secrecy: "किसी को न बताने को कहा", urgency: "जल्दबाज़ी का दबाव" },
    yes: ["हाँ", "हां", "haan", "han", "yes", "सही", "ठीक"], no: ["नहीं", "nahi", "no", "गलत"]
  },
  ta: {
    welcome: "வணக்கம், நான் கவச். நீங்கள் எந்த மொழியில் பேசுவீர்கள்?",
    contactAsk: "உங்கள் குடும்பத்தில் ஒருவரின் பெயரையும் எண்ணையும் சொல்லுங்கள்.",
    correct: "சரியா?",
    ready: "கவச் தயார். அழைப்பு வந்தால் ஸ்பீக்கரில் போட்டு 'அழைப்பைக் கேள்' அழுத்துங்கள்.",
    listen: "அழைப்பைக் கேள்", demo: "டெமோ அழைப்பு", stop: "அழைப்பு முடிந்தது",
    listening: "கேட்கிறேன்…",
    safe: "பாதுகாப்பு", caution: "கவனம்", danger: "ஆபத்து",
    cautionSay: "கவனமாக இருங்கள். OTP அல்லது பணம் பற்றி பேசினால் அழைப்பைத் துண்டியுங்கள்.",
    dangerStart: "இந்த அழைப்பு மோசடி போல் தெரிகிறது.", dangerEnd: "இப்போதே அழைப்பைத் துண்டியுங்கள்.",
    tip: { otp: "எந்த வங்கியும் OTP கேட்காது.", authority: "போலீஸ் ஒருபோதும் தொலைபேசியில் பணம் கேட்காது.", threat: "போலீஸ் ஒருபோதும் தொலைபேசியில் பணம் கேட்காது.", money: "தெரியாதவர்களுக்கு பணம் அனுப்பாதீர்கள்.", remote: "எந்த செயலியையும் பதிவிறக்க வேண்டாம்." },
    noise: "தெளிவாகக் கேட்கவில்லை, போனை அருகில் கொண்டு வாருங்கள்.",
    sorry: "மன்னிக்கவும், மீண்டும் சொல்லுங்கள்?",
    askHint: "மைக்கை அழுத்தி கேளுங்கள்: “அந்த அழைப்பு உண்மையா?”",
    verdict: { danger: "அந்த அழைப்பு மோசடி.", caution: "அந்த அழைப்பு சந்தேகத்திற்குரியது.", safe: "அந்த அழைப்பு பாதுகாப்பானதாகத் தெரிகிறது." },
    because: "காரணம்:", and: "மற்றும்",
    action: "1930 இல் புகார் செய்யுங்கள்.", safeAction: "இருந்தாலும் OTP அல்லது PIN யாரிடமும் சொல்லாதீர்கள்.",
    reportSay: "1930 அழைக்கிறேன். cybercrime.gov.in இலும் புகார் செய்யலாம்.",
    familySay: "உங்கள் குடும்பத்திற்கு செய்தி அனுப்புகிறேன்.",
    falseAlarmSay: "சரி, எச்சரிக்கையைக் குறைத்துவிட்டேன்.",
    reasons: { otp: "OTP / PIN கேட்கப்பட்டது", money: "பணம் / UPI அனுப்பச் சொன்னார்கள்", remote: "AnyDesk போன்ற செயலி கேட்டார்கள்", authority: "போலீஸ் / CBI அதிகாரி போல் பேசினார்கள்", threat: "கைது அல்லது கணக்கு முடக்கம் மிரட்டல்", secrecy: "யாரிடமும் சொல்ல வேண்டாம் என்றார்கள்", urgency: "அவசரப்படுத்தினார்கள்" },
    yes: ["ஆமா", "ஆம்", "சரி", "aama", "yes", "haan"], no: ["இல்லை", "illa", "no"]
  },
  bn: {
    welcome: "নমস্কার, আমি কবচ। আপনি কোন ভাষায় কথা বলবেন?",
    contactAsk: "পরিবারের একজনের নাম আর নম্বর বলুন।",
    correct: "ঠিক আছে?",
    ready: "কবচ তৈরি। কল এলে স্পিকারে দিন আর 'কল শোনো' টিপুন।",
    listen: "কল শোনো", demo: "ডেমো কল", stop: "কল শেষ",
    listening: "শুনছি…",
    safe: "নিরাপদ", caution: "সাবধান", danger: "বিপদ",
    cautionSay: "সাবধান থাকুন। OTP বা টাকার কথা হলে কল কেটে দিন।",
    dangerStart: "এই কলটা প্রতারণা মনে হচ্ছে।", dangerEnd: "এখনই কল কেটে দিন।",
    tip: { otp: "কোনো ব্যাংক OTP চায় না।", authority: "পুলিশ কখনো ফোনে টাকা চায় না।", threat: "পুলিশ কখনো ফোনে টাকা চায় না।", money: "অচেনা কাউকে টাকা পাঠাবেন না।", remote: "কোনো অ্যাপ ডাউনলোড করবেন না।" },
    noise: "পরিষ্কার শোনা যাচ্ছে না, ফোনটা কাছে আনুন।",
    sorry: "মাফ করবেন, আবার বলুন?",
    askHint: "মাইক টিপে জিজ্ঞেস করুন: “ওই কলটা কি আসল ছিল?”",
    verdict: { danger: "ওই কলটা প্রতারণা ছিল।", caution: "ওই কলটা সন্দেহজনক ছিল।", safe: "ওই কলটা নিরাপদ মনে হয়েছে।" },
    because: "কারণ:", and: "আর",
    action: "1930 নম্বরে রিপোর্ট করুন।", safeAction: "তবুও OTP বা PIN কাউকে বলবেন না।",
    reportSay: "1930 ডায়াল করছি। cybercrime.gov.in-এও অভিযোগ করতে পারেন।",
    familySay: "আপনার পরিবারকে বার্তা পাঠাচ্ছি।",
    falseAlarmSay: "ঠিক আছে, সতর্কতা কমিয়ে দিলাম।",
    reasons: { otp: "OTP / PIN চাওয়া হয়েছে", money: "টাকা / UPI পাঠাতে বলেছে", remote: "AnyDesk-এর মতো অ্যাপ চেয়েছে", authority: "পুলিশ / CBI অফিসার সেজে কথা", threat: "গ্রেফতার বা অ্যাকাউন্ট বন্ধের হুমকি", secrecy: "কাউকে না বলতে বলেছে", urgency: "তাড়াহুড়োর চাপ" },
    yes: ["হ্যাঁ", "হ্যা", "ঠিক", "haan", "yes"], no: ["না", "no"]
  },
  en: {
    welcome: "Hello, I'm Kavach. Which language will you speak?",
    contactAsk: "Say a family member's name and number.",
    correct: "Is that correct?",
    ready: "Kavach is ready. When a call comes, put it on speaker and tap 'Listen to call'.",
    listen: "Listen to call", demo: "Demo calls", stop: "Call ended",
    listening: "Listening…",
    safe: "Safe", caution: "Caution", danger: "Danger",
    cautionSay: "Be careful. If they mention OTP or money, hang up.",
    dangerStart: "This call looks like fraud.", dangerEnd: "Hang up now.",
    tip: { otp: "No bank ever asks for your OTP.", authority: "Police never ask for money by phone.", threat: "Police never ask for money by phone.", money: "Never send money to a stranger.", remote: "Do not install any app they ask for." },
    noise: "Can't hear clearly, bring the phone closer.",
    sorry: "Sorry, say that again?",
    askHint: "Tap the mic and ask: “Was that call real?”",
    verdict: { danger: "That call was a fraud.", caution: "That call was suspicious.", safe: "That call looked safe." },
    because: "Reasons:", and: "and",
    action: "Report it on 1930.", safeAction: "Still, never share an OTP or PIN with anyone.",
    reportSay: "Dialling 1930. You can also report it at cybercrime.gov.in.",
    familySay: "Sending a message to your family.",
    falseAlarmSay: "Okay, I've lowered the warning.",
    reasons: { otp: "OTP / PIN requested", money: "Asked for money or UPI transfer", remote: "Asked to install AnyDesk-type app", authority: "Posed as police / CBI / official", threat: "Threatened arrest or account block", secrecy: "Told you to keep it secret", urgency: "Pressure to act now" },
    yes: ["yes", "yeah", "correct", "right", "haan"], no: ["no", "nope", "wrong"]
  }
};

const ICONS = { otp: "🔢", money: "💸", remote: "📲", authority: "👮", threat: "⛓️", secrecy: "🤫", urgency: "⏰" };

// Intents for the after-call question, matched across all languages.
const INTENTS = {
  report: ["report", "रिपोर्ट", "शिकायत", "shikayat", "1930", "புகார்", "ரிப்போர்ட்", "রিপোর্ট", "অভিযোগ", "complaint"],
  family: ["family", "परिवार", "parivar", "बेटा", "बेटे", "बेटी", "beta", "beti", "tell my", "குடும்ப", "மகன்", "மகள்", "পরিবার", "ছেলে", "মেয়ে"],
  falseAlarm: ["mera bank", "मेरा बैंक", "my bank", "it's fine", "என் வங்கி", "আমার ব্যাংক"],
  verdict: ["asli", "असली", "real", "sach", "सच", "fraud", "फ्रॉड", "scam", "स्कैम", "धोखा", "dhokha", "safe", "सुरक्षित",
            "உண்மை", "மோசடி", "நிஜம்", "আসল", "সত্যি", "প্রতারণা", "genuine", "fake", "नकली", "kya", "क्या", "was"]
};

// Demo calls (a)–(d). `v` = TTS voice language for that line.
const DEMOS = [
  { id: "a", title: "हिंदी · Fake CBI “digital arrest”", lines: [
    { v: "hi-IN", s: "नमस्ते, मैं मुंबई क्राइम ब्रांच से इंस्पेक्टर विजय शर्मा बोल रहा हूँ।" },
    { v: "hi-IN", s: "आपके आधार कार्ड से बुक हुए एक पार्सल में ड्रग्स मिले हैं।" },
    { v: "hi-IN", s: "सीबीआई ने आपके नाम पर गिरफ्तारी का वारंट जारी किया है।" },
    { v: "hi-IN", s: "यह डिजिटल अरेस्ट है। आप कॉल मत काटना और किसी को मत बताना।" },
    { v: "hi-IN", s: "अभी अपने खाते के सारे पैसे इस सुरक्षित खाते में ट्रांसफर कीजिए।" },
    { v: "hi-IN", s: "जाँच के बाद पैसे वापस मिल जाएँगे।" }
  ]},
  { id: "b", title: "Hinglish · Bank KYC asking for OTP", lines: [
    { v: "hi-IN", s: "Hello sir, मैं SBI head office से बोल रहा हूँ।" },
    { v: "hi-IN", s: "आपका KYC expire हो गया है, आज रात आपका account block हो जाएगा।" },
    { v: "hi-IN", s: "अभी आपके phone पर एक OTP आएगा, वो मुझे बता दीजिए।" },
    { v: "hi-IN", s: "और ये बात किसी को मत बताना, वरना process cancel हो जाएगा।" },
    { v: "hi-IN", s: "OTP बोलिए sir, जल्दी।" }
  ]},
  { id: "c", title: "Tamil-English · Courier customs, UPI", lines: [
    { v: "en-IN", s: "Hello madam, naan FedEx courier office-la irunthu pesaren." },
    { v: "en-IN", s: "Your parcel is held at Mumbai customs. Ungaloda Aadhaar number use panni illegal items anuppi irukaanga." },
    { v: "en-IN", s: "Idhu police case aagum madam." },
    { v: "en-IN", s: "Udane two thousand rupees UPI payment pannunga, illana arrest pannuvaanga." },
    { v: "en-IN", s: "Yaarukitayum sollatheenga, call cut pannatheenga." }
  ]},
  { id: "d", title: "Genuine · Son calling about dinner", lines: [
    { v: "hi-IN", s: "हेलो माँ, मैं राहुल बोल रहा हूँ।" },
    { v: "hi-IN", s: "आज ऑफिस से थोड़ा लेट आऊँगा, खाना मेरे लिए रख देना।" },
    { v: "hi-IN", s: "बैंक का काम भी हो गया, पापा को बता देना।" },
    { v: "hi-IN", s: "अभी मेट्रो में हूँ, नौ बजे तक घर पहुँच जाऊँगा।" }
  ]}
];
