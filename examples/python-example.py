# RJ Siyam API — Python Example (যেকোনো project-এ ব্যবহার করুন)
# pip install requests
# BASE-এ আপনার hosting link দিন (Railway থেকে পাবেন)
import requests

BASE = "https://YOUR-LINK.up.railway.app"


def youtube_mp3(video_url):
    data = requests.get(f"{BASE}/api/youtube/mp3", params={"url": video_url}, timeout=60).json()
    print("Title:", data["result"]["title"])
    print("Download:", data["result"]["downloadUrl"])
    return data["result"]


def youtube_mp4(video_url):
    data = requests.get(f"{BASE}/api/youtube/mp4", params={"url": video_url}, timeout=60).json()
    return data["result"]  # {downloadUrl, fileUrl, thumbnail, ...}


def ai_chat(message):
    data = requests.get(f"{BASE}/api/ai/chat", params={"message": message}, timeout=60).json()
    return data["result"]["reply"]


# AI Image: BASE/api/ai/image?prompt=cat
# AI Voice: BASE/api/ai/tts?text=hello&lang=bn

if __name__ == "__main__":
    print(ai_chat("আসসালামু আলাইকুম, এক লাইনে উত্তর দাও"))
