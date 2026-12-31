// RJ Siyam API — JavaScript Example (যেকোনো project-এ ব্যবহার করুন)
// BASE-এ আপনার hosting link দিন (Railway থেকে পাবেন)
const BASE = "https://YOUR-LINK.up.railway.app";

async function youtubeMP3(videoUrl) {
  const r = await fetch(`${BASE}/api/youtube/mp3?url=${encodeURIComponent(videoUrl)}`);
  const j = await r.json();
  console.log("Title:", j.result.title);
  console.log("Download:", j.result.downloadUrl); // এখানে direct download link
  return j.result;
}

async function youtubeMP4(videoUrl) {
  const r = await fetch(`${BASE}/api/youtube/mp4?url=${encodeURIComponent(videoUrl)}`);
  const j = await r.json();
  return j.result; // { downloadUrl, fileUrl, thumbnail, ... }
}

async function aiChat(message) {
  const r = await fetch(`${BASE}/api/ai/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  const j = await r.json();
  return j.result.reply;
}

// AI Image — সরাসরি img tag-এ: <img src=".../api/ai/image?prompt=cat">
const imageLink = `${BASE}/api/ai/image?prompt=${encodeURIComponent("a cat in the garden")}`;
// AI Voice — সরাসরি audio-তে: <audio src=".../api/ai/tts?text=hi&lang=bn" controls>
const voiceLink = `${BASE}/api/ai/tts?text=${encodeURIComponent("আসসালামু আলাইকুম")}&lang=bn`;

module.exports = { youtubeMP3, youtubeMP4, aiChat, imageLink, voiceLink };
console.log("RJ Siyam API ready! Image:", imageLink);
