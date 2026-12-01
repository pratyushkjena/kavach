# Kavach (कवच): a live scam-call shield that speaks your language

Kavach listens to a phone call on speakerphone and warns you **by voice, in your own language, while the call is still going on**, when it sounds like a scam: fake CBI "digital arrest", bank KYC/OTP fraud, courier-customs UPI fraud. After the call you can ask it *"Kya woh call asli thi?"* ("Was that call real?"). It answers in 2–3 sentences, and if you say "report karo" ("report it") it dials **1930**.

Built for the Wispr Flow × Scaler **Build for Bharat** hackathon (theme: *Everyday access for all*).

## Run it (no keys, no accounts)

```bash
docker compose up
# open http://localhost:8080 in Chrome or Edge (desktop or Android)
```

There is no Docker requirement. It is a static site, so any static server works:

```bash
cd web && python3 -m http.server 8080
```

Microphone access needs `localhost` or HTTPS. Voice input uses the browser's built-in speech recognition, which works in Chrome and Edge. In other browsers you can type lines instead.

**No secret keys or environment variables are needed.** All scam detection runs on the device.

## The flow

1. **Setup by voice.** Kavach asks *"Aap kis bhasha mein baat karenge?"* ("Which language will you speak?"). You say or tap हिंदी / தமிழ் / বাংলা / English. Then you say a family member's name and number, and Kavach reads it back and asks *"Sahi hai?"* ("Correct?").
2. **During a call.** Put the call on speaker and tap **Call suno** ("Listen to call"). Kavach transcribes the call and scores it in real time:

   | Signal | Points |
   |---|---|
   | OTP / PIN / CVV / card number requested | +30 |
   | Money transfer, UPI, "safe account" | +30 |
   | Remote-access app (AnyDesk, TeamViewer) | +30 |
   | Police / CBI / customs / RBI / TRAI impersonation | +25 |
   | Arrest, legal threat, or account-block threat | +25 |
   | Secrecy ("kisi ko mat batana", "call mat kaatna") | +20 |
   | Urgency ("abhi", "2 ghante mein", "udane") | +10 |

   - **0–39 Safe:** green shield, silent.
   - **40–69 Caution:** yellow screen, two vibrations, a soft spoken warning.
   - **70+ Danger:** red screen, three vibrations, a loud spoken warning with the reason ("No bank ever asks for OTP… hang up now"), repeated every 10 s while the call continues, and a one-tap WhatsApp alert to the family member.
3. **After the call.** Tap the mic and ask *"Kya woh call asli thi?"* ("Was that call real?"). You hear the verdict, the top two reasons and one action. Say *"report karo"* ("report it") to dial 1930, or *"beta ko batao"* ("tell my son") to alert family. Say *"yeh mera bank hai"* ("it's my bank") to mark a false alarm.

### Demo calls

The home screen has four sample calls that are played with text-to-speech. Each line goes to the engine as it finishes, the same way a speech-to-text result would arrive:

| Call | Language | Expected | Result |
|---|---|---|---|
| A: fake CBI "digital arrest" | Hindi | Danger | Danger at line 4 (score 70 → 100) |
| B: bank KYC asking for OTP | Hinglish | Danger | Danger at line 4 (85) |
| C: courier customs, UPI | Tamil-English | Danger | Danger at line 4 (90 → 100) |
| D: son calling about dinner | Hindi | Safe | Stays Safe (10) |

## How it handles real-world India

- **Code-mixing:** every sentence is checked against the keyword lists of **all** languages (Devanagari, Tamil, Bengali and romanised spellings), so "आपका KYC expire हो गया" and "udane UPI payment pannunga" both match.
- **Accents and transliteration:** the lists hold variants such as "OTP / o t p / ओटीपी / ஓடிபி / ওটিপি" and "arrest / giraftaar / गिरफ्तार / கைது / গ্রেফতার".
- **One word is never enough:** "bank" alone scores 0, and a single OTP mention scores 30 (Safe). A warning needs a *combination* of signals.
- **Noise:** speech-to-text confidence below 0.6 on three segments in a row shows 👂 and Kavach says *"Saaf sunai nahi de raha, phone paas laaiye"* ("Can't hear clearly, bring the phone closer"). A signal from an unclear segment only counts if it is heard twice, so noise alone cannot raise Danger.
- **Its own voice:** Kavach ignores the microphone while it is speaking a warning.
- **Missing voices:** if the phone has no Tamil or Bengali text-to-speech voice, the warning is spoken in English and still shown in the chosen script.
- **No internet for scoring:** the scoring runs entirely in the browser. (Chrome's speech recognition itself does use Google's servers.)
- **Privacy:** audio is never stored, transcripts stay in memory only, and the last-call summary is deleted after 24 hours.

## Code

```
web/
  index.html   screens: start → language → trusted contact → home → call → after-call
  engine.js    the scam-signal engine (60-second window, weights, clear/unclear rule)
  i18n.js      spoken and on-screen text in hi / ta / bn / en, intents, 4 demo calls
  app.js       speech in/out, alerts, vibration, after-call Q&A
  style.css    large high-contrast UI (24px+), green / yellow / red states
docker-compose.yml   nginx serving web/
```

## Known limits (honest)

- Android does not let apps read normal call audio, so the prototype relies on **speakerphone**. Running inside the phone's dialler needs a partnership with phone makers or telecom operators.
- Browser speech recognition takes one language at a time. `hi-IN` handles Hindi and Hinglish well, while Tamil-English and Bengali-English need the matching recogniser to be selected. A production build would use an Indic code-mixed speech-to-text model (e.g. IndicConformer or a fine-tuned Whisper) with per-sentence language detection.
- Detection uses keywords and weights only. The next step is a small classifier trained on labelled Indic scam transcripts (from 1930 / cybercrime.gov.in reports), with this rule score kept as a fast fallback.

## Built with Wispr Flow

We dictated our Round 1 idea, prompt and impact write-ups, the build prompts and this README with Wispr Flow, mostly in Hinglish.

MIT licence.
