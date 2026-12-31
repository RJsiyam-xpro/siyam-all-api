// ──────────────────────────────────────────────
//  RJ Siyam — YouTube Engine
//  Primary: yt-dlp (best formats, all sites)
//  Fallback: youtubei.js (Innertube, serverless-friendly)
// ──────────────────────────────────────────────
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
function ytDlpBin() {
  try {
    const m = require('yt-dlp-exec');
    const candidates = [
      m.executablePath,
      path.join(__dirname, '..', 'node_modules', 'yt-dlp-exec', 'bin', process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp'),
    ];
    for (const c of candidates) if (c && fs.existsSync(c)) return c;
  } catch (_) {}
  return 'yt-dlp'; // system install (e.g. pip yt-dlp in Docker)
}

function extractId(url = '') {
  const m = String(url).match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}
function fmtSize(b) {
  if (!b) return null;
  if (b > 1048576) return (b / 1048576).toFixed(1) + ' MB';
  if (b > 1024) return (b / 1024).toFixed(1) + ' KB';
  return b + ' B';
}
function runYtDlp(args, timeoutMs = 90000) {
  return new Promise((resolve, reject) => {
    const proc = spawn(ytDlpBin(), args);
    let out = '', err = '';
    const timer = setTimeout(() => { proc.kill('SIGKILL'); reject(new Error('YouTube request timeout. Please try again.')); }, timeoutMs);
    proc.stdout.on('data', d => out += d);
    proc.stderr.on('data', d => err += d);
    proc.on('error', e => { clearTimeout(timer); reject(e); });
    proc.on('close', code => {
      clearTimeout(timer);
      if (code === 0) resolve(out);
      else reject(new Error((err || 'yt-dlp failed').slice(-600)));
    });
  });
}

async function ytDlpInfo(url) {
  const out = await runYtDlp(['--dump-single-json', '--no-warnings', '--no-playlist', '--no-cache-dir', url]);
  return JSON.parse(out);
}

function parseYtDlpInfo(info, url) {
  const formats = (info.formats || [])
    .filter(f => f.url)
    .map(f => ({
      formatId: String(f.format_id),
      ext: f.ext,
      quality: f.format_note || (f.height ? f.height + 'p' : 'audio'),
      height: f.height || null,
      width: f.width || null,
      fps: f.fps || null,
      vcodec: f.vcodec && f.vcodec !== 'none' ? f.vcodec : null,
      acodec: f.acodec && f.acodec !== 'none' ? f.acodec : null,
      hasVideo: !!(f.vcodec && f.vcodec !== 'none'),
      hasAudio: !!(f.acodec && f.acodec !== 'none'),
      filesize: f.filesize || f.filesize_approx || null,
      filesizeText: fmtSize(f.filesize || f.filesize_approx),
      url: f.url,
    }));
  const combined = formats.filter(f => f.hasVideo && f.hasAudio && f.ext === 'mp4').sort((a, b) => (b.height || 0) - (a.height || 0));
  const videoOnly = formats.filter(f => f.hasVideo && !f.hasAudio).sort((a, b) => (b.height || 0) - (a.height || 0));
  const audioOnly = formats.filter(f => f.hasAudio && !f.hasVideo).sort((a, b) => (b.filesize || 0) - (a.filesize || 0));
  return {
    id: info.id, title: info.title, author: info.uploader || info.channel || null,
    channel: info.channel || null, duration: info.duration || null,
    durationText: info.duration ? `${Math.floor(info.duration / 60)}:${String(info.duration % 60).padStart(2, '0')}` : null,
    views: info.view_count || null, likes: info.like_count || null,
    thumbnail: info.thumbnail || (info.id ? `https://i.ytimg.com/vi/${info.id}/hqdefault.jpg` : null),
    url: info.webpage_url || url,
    formats,
    best: {
      mp4: combined[0] || formats.filter(f => f.hasVideo)[0] || null,
      video: videoOnly[0] || null,
      audio: audioOnly[0] || formats.filter(f => f.hasAudio)[0] || null,
    },
  };
}

// Fallback engine — youtubei.js (works even where yt-dlp binary is unavailable, e.g. Vercel)
async function youtubeiInfo(url) {
  const id = extractId(url);
  if (!id) throw new Error('Invalid YouTube URL');
  const mod = await import('youtubei.js');
  const Innertube = mod.Innertube || mod.default?.Innertube;
  const yt = await Innertube.create({ lang: 'en', location: 'US' });
  const info = await yt.getInfo(id);
  const basic = info.basic_info || {};
  let all = [...(info.streaming_data?.formats || []), ...(info.streaming_data?.adaptive_formats || [])];
  const formats = [];
  for (const f of all) {
    try {
      const url2 = f.url || (f.decipher ? f.decipher(yt.session.player) : null);
      if (!url2) continue;
      formats.push({
        formatId: String(f.itag), ext: f.mime_type?.split('/')[1]?.split(';')[0] || 'mp4',
        quality: f.height ? f.height + 'p' : 'audio', height: f.height || null, width: f.width || null,
        fps: null, vcodec: f.codecs && f.has_video ? f.codecs : null, acodec: f.codecs && f.has_audio ? f.codecs : null,
        hasVideo: !!f.has_video, hasAudio: !!f.has_audio,
        filesize: f.content_length ? Number(f.content_length) : null,
        filesizeText: fmtSize(f.content_length ? Number(f.content_length) : null), url: url2,
      });
    } catch (_) {}
  }
  const combined = formats.filter(f => f.hasVideo && f.hasAudio).sort((a, b) => (b.height || 0) - (a.height || 0));
  const audioOnly = formats.filter(f => f.hasAudio && !f.hasVideo);
  return {
    id, title: basic.title, author: basic.author || null, channel: basic.channel?.name || basic.author || null,
    duration: basic.duration || null, thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, url,
    formats,
    best: { mp4: combined[0] || null, video: formats.filter(f => f.hasVideo && !f.hasAudio)[0] || null, audio: audioOnly[0] || null },
  };
}

async function getYouTubeInfo(url) {
  try {
    const info = await ytDlpInfo(url);
    return parseYtDlpInfo(info, url);
  } catch (e1) {
    try { return await youtubeiInfo(url); }
    catch (e2) { throw new Error('Could not process this YouTube link. Make sure it is a public video URL. (' + String(e1.message || e1).slice(0, 200) + ')'); }
  }
}

function pickFormat(parsed, type = 'mp4', quality) {
  type = String(type).toLowerCase();
  if (type === 'mp3' || type === 'audio') return parsed.best.audio;
  if (type === '360' || type === '480' || type === '720' || type === '1080') {
    const h = Number(type);
    const cand = parsed.formats.filter(f => f.hasVideo && f.hasAudio && f.height && f.height <= h + 60).sort((a, b) => (b.height || 0) - (a.height || 0));
    return cand[0] || parsed.best.mp4;
  }
  if (quality) {
    const h = Number(String(quality).replace(/[^0-9]/g, ''));
    if (h) { const c = parsed.formats.filter(f => f.hasVideo && f.hasAudio && f.height && f.height <= h + 60).sort((a, b) => (b.height || 0) - (a.height || 0)); if (c[0]) return c[0]; }
  }
  return parsed.best.mp4 || parsed.best.video;
}

async function searchYouTube(q) {
  try {
    const out = await runYtDlp(['--dump-single-json', '--flat-playlist', '--no-warnings', '--no-cache-dir', `ytsearch8:${q}`], 60000);
    const j = JSON.parse(out);
    return (j.entries || []).map(e => ({
      id: e.id, title: e.title, url: e.url && e.url.startsWith('http') ? e.url : `https://www.youtube.com/watch?v=${e.id}`,
      thumbnail: e.thumbnail || `https://i.ytimg.com/vi/${e.id}/hqdefault.jpg}`, duration: e.duration || null, channel: e.channel || e.uploader || null,
    }));
  } catch (_) {
    const mod = await import('youtubei.js');
    const Innertube = mod.Innertube || mod.default?.Innertube;
    const yt = await Innertube.create({ lang: 'en', location: 'US' });
    const res = await yt.search(q, { type: 'video' });
    return (res.results || []).slice(0, 8).map(v => ({
      id: v.id, title: v.title?.text || v.title, url: `https://www.youtube.com/watch?v=${v.id}`,
      thumbnail: v.thumbnails?.slice(-1)[0]?.url || `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`, channel: v.author?.name || null,
    }));
  }
}

// Generic downloader (TikTok / Facebook / Instagram / X / SoundCloud ...)
async function getGenericInfo(url) {
  const info = await ytDlpInfo(url);
  return parseYtDlpInfo(info, url);
}

// Real downloadable file: convert/merge to a temp file (true .mp3/.mp4), then stream it.
// (Converting straight to stdout skips post-processing in yt-dlp, so temp file is required.)
function streamDownload(url, type, parsed, res, safeTitle) {
  const isMp3 = type === 'mp3' || type === 'audio';
  const os = require('os');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'siyam-'));
  const template = path.join(tmpDir, 'file.%(ext)s');
  const fallback = () => {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
    if (!res.headersSent) { const f = pickFormat(parsed, type); if (f) return res.redirect(f.url); res.status(500).end('Download failed'); }
  };
  let ffmpegPath = null;
  try { const p = require('ffmpeg-static'); if (p && fs.existsSync(p)) ffmpegPath = p; } catch (_) {}
  const ffArgs = ffmpegPath ? ['--ffmpeg-location', ffmpegPath] : [];
  const args = isMp3
    ? [...ffArgs, '-x', '--audio-format', 'mp3', '--audio-quality', '0', '-o', template, '--no-warnings', '--no-playlist', url]
    : [...ffArgs, '-f', 'bv*[height<=1080][ext=mp4]+ba[ext=m4a]/best[height<=1080]/best', '--merge-output-format', 'mp4', '-o', template, '--no-warnings', '--no-playlist', url];
  const proc = spawn(ytDlpBin(), args);
  let errLog = '';
  proc.stdout.on('data', () => {});
  proc.stderr.on('data', d => errLog += d);
  proc.on('error', fallback);
  proc.on('close', code => {
    if (code !== 0) return fallback();
    let file = null;
    try { file = fs.readdirSync(tmpDir).map(n => path.join(tmpDir, n)).sort((a, b) => (isMp3 ? b.endsWith('.mp3') - a.endsWith('.mp3') : 0))[0]; } catch (_) {}
    if (!file || !fs.existsSync(file)) return fallback();
    const ext = path.extname(file).slice(1) || (isMp3 ? 'mp3' : 'mp4');
    res.setHeader('Content-Disposition', `attachment; filename="${safeTitle}.${ext}"`);
    res.setHeader('Content-Type', isMp3 ? 'audio/mpeg' : 'video/mp4');
    const stat = fs.statSync(file);
    res.setHeader('Content-Length', stat.size);
    const stream = fs.createReadStream(file);
    stream.pipe(res);
    stream.on('close', () => { try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {} });
    res.on('close', () => { try { stream.destroy(); } catch (_) {} });
  });
}

module.exports = { extractId, getYouTubeInfo, getGenericInfo, pickFormat, searchYouTube, streamDownload, runYtDlp };
