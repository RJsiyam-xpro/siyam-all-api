# ⚡ RJ SIYAM • SIYAM ALL API

<p align="center">
  <b>YouTube Download • AI Chat • AI Image • AI Sweet Voice — One Powerful API</b><br>
  <i>Made with ❤️ by <b>RJ Siyam</b></i>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Creator-RJ%20Siyam-red?style=for-the-badge" alt="RJ Siyam">
  <img src="https://img.shields.io/badge/API-YouTube%20%7C%20AI%20Chat%20%7C%20AI%20Image%20%7C%20Voice-7c3aed?style=for-the-badge" alt="API">
  <img src="https://img.shields.io/badge/License-MIT-success?style=for-the-badge" alt="MIT">
</p>

> **RJ Siyam**-এর অফিসিয়াল পাওয়ারফুল API — YouTube MP3/MP4 ডাউনলোড, Messenger-স্টাইল AI চ্যাট (মিষ্টি ভয়েসে উত্তর), AI ছবি তৈরি, আর Social ডাউনলোডার — সব এক জায়গায়!

---

## 🚀 Live Features

| Feature | Endpoint |
|---|---|
| 🎬 YouTube Info | `GET /api/youtube/info?url=` |
| 🎵 YouTube MP3 | `GET /api/youtube/mp3?url=` |
| 🎞️ YouTube MP4 | `GET /api/youtube/mp4?url=` |
| ⬇️ Download (JSON links) | `GET /api/youtube/download?url=&type=mp4\|mp3\|720` |
| 📥 Real File Download | `GET /api/youtube/file?url=&type=mp4\|mp3` |
| 🔍 YouTube Search | `GET /api/youtube/search?q=` |
| 📱 TikTok/FB/Insta/X | `GET /api/social/download?url=` |
| 💬 AI Chat | `GET /api/ai/chat?message=` (POST-ও হবে) |
| 🎨 AI Image | `GET /api/ai/image?prompt=` |
| 🎙️ AI Sweet Voice | `GET /api/ai/tts?text=&lang=bn` |
| 💚 Status | `GET /api/status` |
| 🌐 Landing Page | `GET /` |
| 💬 Messenger AI Chat App | `GET /chat` |

## 📺 YouTube Download Examples

```bash
# Video info + all formats
curl "https://YOUR-SITE/api/youtube/info?url=https://youtu.be/VIDEO_ID"

# MP3 download link (JSON)
curl "https://YOUR-SITE/api/youtube/mp3?url=https://youtu.be/VIDEO_ID"

# MP4 download link (JSON)
curl "https://YOUR-SITE/api/youtube/mp4?url=https://youtu.be/VIDEO_ID"

# Real .mp4 / .mp3 file download
curl -OJ "https://YOUR-SITE/api/youtube/file?url=https://youtu.be/VIDEO_ID&type=mp4"
curl -OJ "https://YOUR-SITE/api/youtube/file?url=https://youtu.be/VIDEO_ID&type=mp3"

# Search
curl "https://YOUR-SITE/api/youtube/search?q=lofi+music"
```

## 🤖 AI Examples

```bash
# AI Chat (বাংলা/English — ভাষা অনুযায়ী উত্তর দেয়)
curl "https://YOUR-SITE/api/ai/chat?message=আসসালামু আলাইকুম, কেমন আছো?"

# AI Image (ছবি তৈরি)
curl -o image.jpg "https://YOUR-SITE/api/ai/image?prompt=a+red+rose+at+sunset"
curl "https://YOUR-SITE/api/ai/image?prompt=a+cat+in+space&json=1"

# AI Sweet Voice (মিষ্টি মানুষের কণ্ঠ — MP3)
curl -o voice.mp3 "https://YOUR-SITE/api/ai/tts?text=আসসালামু আলাইকুম, কেমন আছেন?&lang=bn"
curl -o voice.mp3 "https://YOUR-SITE/api/ai/tts?text=Hello, how are you?&lang=en"
```

সব response-এ branding থাকে:
```json
{
  "status": true,
  "creator": "RJ Siyam",
  "branding": { "name": "RJ Siyam", "apiName": "SIYAM API", "poweredBy": "RJ Siyam • siyam-all-api" },
  "result": { }
}
```

## 🛠️ Run Locally

```bash
git clone https://github.com/RJsiyam-xpro/siyam-all-api.git
cd siyam-all-api
npm install
npm start
# → http://localhost:3000
# → http://localhost:3000/chat  (Messenger AI Chat)
```

> MP3 real file conversion-এর জন্য `ffmpeg` থাকলে ভালো হয় (Docker image-এ দেওয়া আছে)।

## ☁️ Deploy (এক ক্লিকে)

**Vercel:** Repo import করুন → Deploy. (yt-dlp binary ছাড়া fallback engine youtubei.js ব্যবহার হয়)

**Railway / Render / VPS (সবচেয়ে powerful — real MP3 conversion সহ):**
```bash
docker build -t siyam-all-api .
docker run -p 3000:3000 siyam-all-api
```
অথবা শুধু `npm install && npm start` চালালেই হবে (yt-dlp ও ffmpeg থাকা সার্ভারে সেরা কাজ করে)।

## 🔑 Optional: নিজের AI Key

`.env.example` কপি করে `.env` বানান — key দিলে সেই AI ব্যবহার হবে, না দিলে built-in free AI অটো কাজ করবে:

```env
OPENAI_API_KEY=
GEMINI_API_KEY=
API_KEY=          # দিলে সব API-তে ?apikey= লাগবে
PORT=3000
```

## 💬 Messenger AI Chat App

`/` পেজে **AI Chat** বাটনে ক্লিক করুন অথবা সরাসরি `/chat` খুলুন:
- ✍️ টেক্সট মেসেজ পাঠান
- 🎙️ মাইক বাটনে ভয়েসে বলুন
- 🔊 সব উত্তর **মিষ্টি ভয়েসে** শুনুন (auto-play)
- 🎨 `ছবি বানাও: ...` লিখলেই AI পিক বানিয়ে দেবে

---

<p align="center"><b>RJ SIYAM</b> • SIYAM ALL API ⚡<br>Created with ❤️ by <b>RJ Siyam</b> • <a href="https://github.com/RJsiyam-xpro/siyam-all-api">github.com/RJsiyam-xpro/siyam-all-api</a></p>

## 📊 API Logs & Configuration

Copy `.env.example` to `.env` and configure only the keys you use. Never commit your real `.env` file.

Every HTTP request is written as one JSON record per line to `logs/api.log`. Failed API responses (4xx/5xx) also create an `application_error` record. Each request record includes timestamp, method, path (query strings are not logged), status, duration, and client IP.

For a persistent deployment, set `LOG_DIR` to a mounted persistent volume; many serverless platforms have ephemeral filesystems, so local log files may disappear after a restart or redeploy. Logs are intentionally not exposed through a public API endpoint.

To require an API key, set `API_KEY` in the hosting environment. Clients can then send either the `x-api-key` HTTP header or the `apikey` query parameter. Prefer the header so the key is not copied into URLs or access logs.

Example:
```bash
cp .env.example .env
npm start
# inspect logs
tail -f logs/api.log
```
