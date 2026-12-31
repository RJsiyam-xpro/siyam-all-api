// ──────────────────────────────────────────────
//  RJ Siyam — AI Engine (Chat + Image + Sweet Voice)
//  Built-in free AI works instantly. Add your own
//  OPENAI_API_KEY / GEMINI_API_KEY in .env to upgrade.
// ──────────────────────────────────────────────
const SYSTEM = 'You are RJ Siyam AI, a sweet friendly assistant created by RJ Siyam. Answer in the same language the user uses (Bengali if they write Bengali, English if English). Be natural like talking to a friend on Messenger. Keep answers helpful and fairly short (2-5 sentences) because answers will be spoken aloud in voice. Do not use markdown, emojis are okay rarely.';

async function chatWithGemini(message, history = []) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('no gemini key');
  const contents = [
    ...history.slice(-6).map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
    { role: 'user', parts: [{ text: message }] },
  ];
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents }),
  });
  const j = await r.json();
  const text = j.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
  if (!text) throw new Error('empty gemini response');
  return text;
}

async function chatWithOpenAI(message, history = []) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error('no openai key');
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [{ role: 'system', content: SYSTEM }, ...history.slice(-6), { role: 'user', content: message }],
    }),
  });
  const j = await r.json();
  const text = j.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error('empty openai response');
  return text;
}

async function chatFree(message, history = []) {
  // Free built-in AI via Pollinations (no key needed)
  try {
    const r = await fetch('https://text.pollinations.ai/', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'openai',
        messages: [{ role: 'system', content: SYSTEM }, ...history.slice(-6), { role: 'user', content: message }],
        private: true,
      }),
      signal: AbortSignal.timeout(45000),
    });
    if (r.ok) { const t = (await r.text()).trim(); if (t && t.length > 1) return t; }
  } catch (_) {}
  const prompt = `${SYSTEM}\nUser: ${message}\nAssistant:`;
  const r = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}?model=openai`, { signal: AbortSignal.timeout(45000) });
  if (!r.ok) throw new Error('AI service busy, please try again');
  return (await r.text()).trim();
}

async function aiChat(message, history = []) {
  if (process.env.GEMINI_API_KEY) { try { return await chatWithGemini(message, history); } catch (_) {} }
  if (process.env.OPENAI_API_KEY) { try { return await chatWithOpenAI(message, history); } catch (_) {} }
  return chatFree(message, history);
}

function imageUrl(prompt, width = 1024, height = 1024, seed) {
  const s = seed || Math.floor(Math.random() * 999999);
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${width}&height=${height}&seed=${s}&nologo=true&model=flux`;
}

async function fetchImageBuffer(prompt, width = 1024, height = 1024) {
  const url = imageUrl(prompt, width, height);
  const r = await fetch(url, { signal: AbortSignal.timeout(90000), headers: { 'User-Agent': 'RJ-Siyam-AI/2.0' } });
  if (!r.ok) throw new Error('Image generation busy, please try again');
  return Buffer.from(await r.arrayBuffer());
}

// ── Sweet human voice (Microsoft Edge Neural voices) + Google fallback ──
const VOICES = {
  bn: ['bn-BD-NabanitaNeural', 'bn-IN-NeerjaNeural'],       // sweet Bengali female
  en: ['en-US-AriaNeural', 'en-US-JennyNeural', 'en-GB-SoniaNeural'],
  hi: ['hi-IN-SwaraNeural'],
};
function pickVoice(lang, voice) {
  if (voice && voice.includes('-')) return voice; // explicit neural voice name
  const list = VOICES[(lang || 'en').split('-')[0]] || VOICES.en;
  const g = String(voice || 'female').toLowerCase();
  if (g === 'male' && `${lang}`.startsWith('bn')) return 'bn-BD-PradeepNeural';
  if (g === 'male') return 'en-US-GuyNeural';
  return list[0];
}

async function edgeTTS(text, voice) {
  const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text);
  const chunks = [];
  for await (const c of audioStream) chunks.push(c);
  const buf = Buffer.concat(chunks);
  if (!buf.length) throw new Error('empty audio');
  return buf;
}

async function googleTTS(text, langCode) {
  const tl = langCode === 'bn' ? 'bn' : langCode === 'hi' ? 'hi' : 'en';
  const part = text.slice(0, 180);
  const r = await fetch(`https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&q=${encodeURIComponent(part)}`, {
    headers: { 'User-Agent': 'Mozilla/5.0 RJ Siyam AI' }, signal: AbortSignal.timeout(30000),
  });
  if (!r.ok) throw new Error('tts failed');
  return Buffer.from(await r.arrayBuffer());
}

async function textToSpeech(text, lang = 'bn', voice = 'female') {
  const clean = String(text || '').replace(/[*_`#>]/g, '').slice(0, 600);
  if (!clean.trim()) throw new Error('No text to speak');
  const v = pickVoice(lang, voice);
  try { return { buffer: await edgeTTS(clean, v), voice: v, engine: 'RJ Siyam Sweet Voice (Edge Neural)' }; }
  catch (_) {
    const lc = (lang || 'bn').split('-')[0];
    return { buffer: await googleTTS(clean, lc), voice: lc, engine: 'RJ Siyam Voice (Google)' };
  }
}

module.exports = { aiChat, imageUrl, fetchImageBuffer, textToSpeech, pickVoice, SYSTEM };
