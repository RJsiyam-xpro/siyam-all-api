// ══════════════════════════════════════════════════════════════
//   RJ SIYAM  •  SIYAM ALL API  •  POWERFUL API
//   YouTube Download • AI Chat • AI Image • AI Sweet Voice
//   GitHub: https://github.com/RJsiyam-xpro/siyam-all-api
//   Created by RJ Siyam ❤️
// ══════════════════════════════════════════════════════════════
const express = require('express');
const cors = require('cors');
const path = require('path');
const { BRAND, brandObject, applyBranding } = require('./lib/branding');
const yt = require('./lib/youtube');
const ai = require('./lib/ai');
const logger = require('./lib/logger');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => { applyBranding(res); next(); });
app.use(logger.requestLogger);

// Optional API-key protection (prefer x-api-key header over query string)
app.use((req, res, next) => {
  if (process.env.API_KEY && req.path.startsWith('/api/')) {
    const key = req.headers['x-api-key'] || req.query.apikey;
    if (key !== process.env.API_KEY) return err(res, 401, 'Invalid API key. Powered by RJ Siyam.');
  }
  next();
});

function ok(res, data = {}) {
  return res.json({ status: true, ...brandObject(), ...data });
}
function err(res, code, msg) {
  logger.logError(msg, { status: code });
  if (res.headersSent || res.writableEnded) return;
  return res.status(code).json({ status: false, ...brandObject(), message: msg });
}
function getQ(req) {
  return req.query.url || req.query.link || req.body?.url || req.body?.link || '';
}
function isValidHttpUrl(value) {
  try {
    const parsed = new URL(String(value).trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
function safeName(s = 'RJ-Siyam') {
  return String(s).replace(/[^\w\- ]+/g, '').trim().slice(0, 60) || 'RJ-Siyam';
}

// ───────────────────────── Pages ─────────────────────────
app.use(express.static(path.join(__dirname, 'public')));
app.get('/chat', (req, res) => res.sendFile(path.join(__dirname, 'public', 'chat.html')));

app.get('/api', (req, res) => ok(res, {
  message: `Welcome to ${BRAND.fullName} by ${BRAND.name}! ⚡`,
  endpoints: {
    youtube: {
      info: 'GET /api/youtube/info?url=VIDEO_URL',
      mp3: 'GET /api/youtube/mp3?url=VIDEO_URL',
      mp4: 'GET /api/youtube/mp4?url=VIDEO_URL',
      download_json: 'GET /api/youtube/download?url=VIDEO_URL&type=mp4|mp3|720',
      download_file: 'GET /api/youtube/file?url=VIDEO_URL&type=mp4|mp3  (real file download)',
      search: 'GET /api/youtube/search?q=your+search',
    },
    social: { download: 'GET /api/social/download?url=LINK  (TikTok / Facebook / Instagram / X)' },
    ai: {
      chat: 'GET /api/ai/chat?message=hello  (or POST {message, history})',
      image: 'GET /api/ai/image?prompt=a+cat+in+space  (returns image)  |  &json=1 for JSON link',
      voice: 'GET /api/ai/tts?text=hello&lang=bn  (sweet human voice MP3)',
    },
    status: 'GET /api/status',
  },
}));

app.get('/api/status', (req, res) => ok(res, {
  uptime: Math.floor(process.uptime()) + 's',
  engine: {
    youtube: 'yt-dlp + youtubei.js',
    ai: process.env.GEMINI_API_KEY ? 'Gemini' : process.env.OPENAI_API_KEY ? 'OpenAI' : 'Built-in Free AI',
    image: 'Flux (Built-in)',
    voice: 'Edge Neural Sweet Voice',
  },
  time: new Date().toISOString(),
}));

// ───────────────────────── YouTube Download ─────────────────────────
app.get('/api/youtube/info', async (req, res) => {
  try {
    const url = getQ(req);
    if (!url || !isValidHttpUrl(url)) {
      return err(res, 400, 'Please give a valid YouTube URL. Example: /api/youtube/info?url=https://youtu.be/xxxx');
    }
    const info = await yt.getYouTubeInfo(url);
    ok(res, { result: info });
  } catch (e) { err(res, 500, e.message); }
});

async function youtubeDownload(req, res, forcedType) {
  try {
    const url = getQ(req);
    const type = (forcedType || req.query.type || req.body?.type || 'mp4').toLowerCase();
    const quality = req.query.quality || req.body?.quality;
    if (!url || !isValidHttpUrl(url)) return err(res, 400, 'Please give a valid YouTube URL.');
    const info = await yt.getYouTubeInfo(url);
    const fmt = yt.pickFormat(info, type, quality);
    if (!fmt) return err(res, 404, 'No downloadable format found for this video.');
    const isAudio = type === 'mp3' || type === 'audio';
    const fileUrl = `${req.protocol}://${req.get('host')}/api/youtube/file?url=${encodeURIComponent(url)}&type=${isAudio ? 'mp3' : 'mp4'}`;
    const useMerged = !isAudio && (!fmt.height || fmt.height < 720);
    ok(res, {
      result: {
        title: info.title,
        author: info.author,
        duration: info.durationText,
        thumbnail: info.thumbnail,
        type: isAudio ? 'mp3' : 'mp4',
        quality: isAudio ? fmt.quality : (useMerged ? '720p-1080p (merged best)' : fmt.quality),
        ext: fmt.ext,
        filesize: fmt.filesizeText,
        downloadUrl: useMerged ? fileUrl : fmt.url,
        directUrl: fmt.url,
        fileUrl,
        bestVideo: info.best.video ? { quality: info.best.video.quality, ext: info.best.video.ext, url: info.best.video.url } : null,
        bestAudio: info.best.audio ? { quality: info.best.audio.quality, ext: info.best.audio.ext, url: info.best.audio.url } : null,
      },
    });
  } catch (e) { err(res, 500, e.message); }
}
app.get('/api/youtube/download', (req, res) => youtubeDownload(req, res));
app.post('/api/youtube/download', (req, res) => youtubeDownload(req, res));
app.get('/api/youtube/mp3', (req, res) => youtubeDownload(req, res, 'mp3'));
app.get('/api/youtube/mp4', (req, res) => youtubeDownload(req, res, 'mp4'));
app.get('/api/ytmp3', (req, res) => youtubeDownload(req, res, 'mp3'));
app.get('/api/ytmp4', (req, res) => youtubeDownload(req, res, 'mp4'));

// Real file stream (actual .mp3/.mp4 file download through this server)
app.get('/api/youtube/file', async (req, res) => {
  try {
    const url = getQ(req);
    const type = (req.query.type || 'mp4').toLowerCase();
    if (!url || !isValidHttpUrl(url)) return err(res, 400, 'Please give a valid YouTube URL.');
    const info = await yt.getYouTubeInfo(url);
    await Promise.resolve(yt.streamDownload(url, type, info, res, safeName(info.title)));
  } catch (e) {
    if (!res.headersSent && !res.writableEnded) {
      return err(res, 500, e.message);
    }
    res.destroy();
  }
});

app.get('/api/youtube/search', async (req, res) => {
  try {
    const q = req.query.q || req.query.query || req.body?.q || '';
    if (!q) return err(res, 400, 'Please give a search query. Example: /api/youtube/search?q=lofi+music');
    const results = await yt.searchYouTube(q);
    ok(res, { result: results });
  } catch (e) { err(res, 500, e.message); }
});

// ───────────────────────── Social Downloader (All-in-One) ─────────────────────────
async function socialDownload(req, res) {
  try {
    const url = getQ(req);
    if (!url || !isValidHttpUrl(url)) {
      return err(res, 400, 'Please give a valid link (TikTok / Facebook / Instagram / X ...).');
    }
    const info = await yt.getGenericInfo(url);
    const fmt = yt.pickFormat(info, req.query.type || 'mp4');
    ok(res, {
      result: {
        title: info.title,
        author: info.author,
        thumbnail: info.thumbnail,
        duration: info.durationText,
        downloadUrl: fmt?.url || info.best.mp4?.url || info.best.audio?.url || null,
        formats: info.formats.slice(0, 30),
      },
    });
  } catch (e) { err(res, 500, e.message); }
}
app.get('/api/social/download', socialDownload);
app.get('/api/downloader', socialDownload);
app.post('/api/downloader', socialDownload);

// ───────────────────────── AI Chat ─────────────────────────
async function chatHandler(req, res) {
  try {
    const message = req.query.message || req.query.prompt || req.query.q || req.body?.message || req.body?.prompt || '';
    const history = req.body?.history || [];
    if (!message) return err(res, 400, 'Please give a message. Example: /api/ai/chat?message=Hello!');
    const reply = await ai.aiChat(String(message), Array.isArray(history) ? history : []);
    ok(res, { result: { reply, message: String(message) } });
  } catch (e) { err(res, 500, e.message); }
}
app.get('/api/ai/chat', chatHandler);
app.post('/api/ai/chat', chatHandler);
app.get('/api/chat', chatHandler);

// ───────────────────────── AI Image ─────────────────────────
app.get('/api/ai/image', async (req, res) => {
  try {
    const prompt = req.query.prompt || req.query.q || req.query.text || '';
    const width = Math.min(2048, Math.max(256, Number(req.query.width) || 1024));
    const height = Math.min(2048, Math.max(256, Number(req.query.height) || 1024));
    if (!prompt) return err(res, 400, 'Please give an image prompt. Example: /api/ai/image?prompt=a+red+rose+in+sunset');
    if (req.query.json === '1' || req.query.format === 'json') {
      const url = ai.imageUrl(prompt, width, height);
      return ok(res, { result: { prompt, url, width, height } });
    }
    if (req.query.redirect === '1') return res.redirect(ai.imageUrl(prompt, width, height));
    const buf = await ai.fetchImageBuffer(prompt, width, height);
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('X-Image-Prompt', encodeURIComponent(prompt));
    res.send(buf);
  } catch (e) { err(res, 500, e.message); }
});
app.get('/api/image', (req, res) => res.redirect(`/api/ai/image?${new URLSearchParams(req.query)}`));

// ───────────────────────── AI Sweet Voice (TTS) ─────────────────────────
async function ttsHandler(req, res) {
  try {
    const text = req.query.text || req.query.q || req.body?.text || '';
    const lang = req.query.lang || req.body?.lang || 'bn';
    const voice = req.query.voice || req.body?.voice || 'female';
    if (!text) return err(res, 400, 'Please give text. Example: /api/ai/tts?text=Hello+world&lang=bn');
    const langText = String(text);
    const isBengali = /[\u0980-\u09FF]/.test(langText);
    const { buffer, voice: v, engine } = await ai.textToSpeech(langText, isBengali ? 'bn' : lang, voice);
    if (req.query.json === '1') {
      return ok(res, { result: { voice: v, engine, audioBase64: buffer.toString('base64'), note: 'Audio is returned as MP3 when json is not set.' } });
    }
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('X-Voice', v);
    res.setHeader('X-Engine', engine);
    res.send(buffer);
  } catch (e) { err(res, 500, e.message); }
}
app.get('/api/ai/tts', ttsHandler);
app.post('/api/ai/tts', ttsHandler);
app.get('/api/tts', ttsHandler);
app.get('/api/ai/voice', ttsHandler);

// 404 + error
app.use((req, res) => err(res, 404, `Endpoint not found. See ${BRAND.fullName} docs at /`));
app.use((e, req, res, next) => err(res, 500, e.message || 'Server error'));

process.on('unhandledRejection', (reason) => {
  logger.logError('unhandledRejection', { reason: String(reason) });
});
process.on('uncaughtException', (error) => {
  logger.logError('uncaughtException', { message: error.message });
});

// Vercel serverless: export app. Local: listen.
if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log('\n╔══════════════════════════════════════════╗');
    console.log('║  ⚡ RJ SIYAM • SIYAM ALL API is LIVE!     ║');
    console.log(`║  🌐 http://localhost:${PORT}                 ║`);
    console.log('║  ▶  YouTube: /api/youtube/mp3?url=...     ║');
    console.log('║  ▶  AI Chat: /api/ai/chat?message=hi      ║');
    console.log('║  ▶  AI Image:/api/ai/image?prompt=cat     ║');
    console.log('║  ▶  AI Voice: /api/ai/tts?text=hello      ║');
    console.log('╚══════════════════════════════════════════╝\n');
  });
}
module.exports = app;
