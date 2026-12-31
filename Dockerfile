# RJ Siyam All API — powerful deployment with yt-dlp + ffmpeg (Railway / Render / VPS / Docker)
FROM node:20-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg python3 curl ca-certificates \
  && pip3 install --break-system-packages -U yt-dlp \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
ENV PORT=3000
EXPOSE 3000
CMD ["node", "api.js"]
