# 👥 RJ Siyam API — মানুষ কীভাবে ব্যবহার করবে?

## প্রথমে আপনি (মালিক) একবার যা করবেন: Hosting

GitHub-এ শুধু code থাকে — API live হয় hosting থেকে।

1. [railway.app](https://railway.app) → Login with GitHub
2. **New Project → Deploy from GitHub repo** → `siyam-all-api` select করুন
3. Deploy শেষ হলে **Settings → Networking → Generate Domain**
4. সেখান থেকে পাবেন আপনার live link, যেমন:
   `https://siyam-all-api-production.up.railway.app`
5. এই link-টাই আপনার **API BASE URL** — এটাই মানুষকে দেবেন।

## মানুষকে কী দেবেন? (Copy করে পাঠিয়ে দিন)

```
⚡ RJ Siyam API LIVE!
Base: https://YOUR-LINK.up.railway.app

🎬 YouTube MP3:  /api/youtube/mp3?url=YOUTUBE_LINK
🎬 YouTube MP4:  /api/youtube/mp4?url=YOUTUBE_LINK
🎬 Real File:    /api/youtube/file?url=YOUTUBE_LINK&type=mp3
💬 AI Chat:      /api/ai/chat?message=hello
🎨 AI Image:     /api/ai/image?prompt=a+cat+in+space
🎙️ AI Voice:     /api/ai/tts?text=hello&lang=bn

By RJ Siyam ❤️
```

## যে কেউ নিজের code/file-এ কীভাবে ব্যবহার করবে?

হ্যাঁ — যেকোনো মানুষ তার website/app/bot-এর code থেকে সরাসরি এই API call করে ব্যবহার করতে পারবে।
তার কিছু install করা লাগবে না, শুধু আপনার live link ব্যবহার করবে। API call করলেই
automatic response / download link / ছবি / voice তৈরি হয়ে আসবে।

### JavaScript (Node / Browser)
```js
const BASE = "https://YOUR-LINK.up.railway.app"; // এখানে আপনার hosting link দিন

// YouTube MP3 link পাওয়া
const res = await fetch(`${BASE}/api/youtube/mp3?url=${encodeURIComponent("https://youtu.be/VIDEO_ID")}`);
const data = await res.json();
console.log(data.result.downloadUrl); // download link

// AI Chat
const chat = await fetch(`${BASE}/api/ai/chat?message=${encodeURIComponent("আসসালামু আলাইকুম")}`);
console.log((await chat.json()).result.reply);

// AI Image (সরাসরি <img> এও ব্যবহার করা যায়)
const imgSrc = `${BASE}/api/ai/image?prompt=cute+cat`;

// AI Voice
const voiceSrc = `${BASE}/api/ai/tts?text=Hello+world&lang=bn`;
```

### Python
```python
import requests
BASE = "https://YOUR-LINK.up.railway.app"  # আপনার hosting link

data = requests.get(f"{BASE}/api/youtube/mp4", params={"url": "https://youtu.be/VIDEO_ID"}).json()
print(data["result"]["downloadUrl"])

reply = requests.get(f"{BASE}/api/ai/chat", params={"message": "hello"}).json()
print(reply["result"]["reply"])
```

## মনে রাখুন
- **GitHub link = code রাখার জায়গা** (মানুষ এখান থেকে API চালাতে পারবে না সরাসরি)।
- **Hosting link = আসল API** (মানুষ এটা দিয়ে ব্যবহার করবে)।
- কেউ চাইলে GitHub থেকে clone করে নিজের hosting-এও চালাতে পারবে: `npm install && npm start`
- Free hosting-এ সবাই ব্যবহার করলে bandwidth শেষ হতে পারে — দরকার হলে `.env`-এ `API_KEY` সেট করে
  শুধু আপনার দেওয়া key-ওয়ালা লোকজন ব্যবহার করতে পারবে।

— RJ Siyam ❤️

## 🔐 API Key সেটআপ

হোস্টিংয়ের Environment Variables-এ `API_KEY` সেট করুন। এরপর প্রতিটি `/api/*` request-এ নিচের যেকোনো একটি দিন:

- HTTP header: `x-api-key: আপনার-কী` (এটাই সুপারিশকৃত)
- অথবা query parameter: `?apikey=আপনার-কী`

নিজের আসল key কখনো GitHub-এ commit করবেন না। `.env.example` শুধু নমুনা; নিজের মেশিনে সেটি কপি করে `.env` বানান।

## 📊 লগ কোথায় দেখবেন?

সার্ভার প্রতিটি request-এর সময়, method, path, status code এবং response time JSON Lines format-এ `logs/api.log`-এ রাখে। 4xx/5xx error-ও আলাদা `application_error` record হিসেবে লেখা হয়।

লোকাল সার্ভারে:
```bash
tail -f logs/api.log
```

Railway/Render/VPS-এ log হারানো ঠেকাতে persistent volume mount করে Environment Variable `LOG_DIR`-এ সেই folder-এর path দিন। Vercel-এর মতো serverless platform-এ local filesystem স্থায়ী নয়; সেখানে host-এর runtime logs ব্যবহার করুন।
