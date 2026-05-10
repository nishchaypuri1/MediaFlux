const express = require('express');
const router = express.Router();
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const FFMPEG_PATH = 'C:\\Users\\nishc\\OneDrive\\Desktop\\ffmpeg\\ffmpeg-master-latest-win64-gpl\\bin\\ffmpeg.exe';

router.get('/', (req, res) => {
  const { url, format } = req.query;
  if (!url) return res.status(400).json({ error: 'URL required' });

  const downloadsDir = path.join(__dirname, '../../downloads');
  if (!fs.existsSync(downloadsDir)) fs.mkdirSync(downloadsDir, { recursive: true });

  const outputTemplate = path.join(downloadsDir, '%(title)s.%(ext)s');

  let args;
  if (format === 'mp3') {
    args = [
      '-f', 'bestaudio',
      '-x', '--audio-format', 'mp3',
      '--audio-quality', '0',
      '--ffmpeg-location', FFMPEG_PATH,
      '-o', outputTemplate,
      '--no-playlist',
      url
    ];
  } else {
    args = [
      '-f', 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/bestvideo+bestaudio/best',
      '--merge-output-format', 'mp4',
      '--ffmpeg-location', FFMPEG_PATH,
      '-o', outputTemplate,
      '--no-playlist',
      url
    ];
  }

  const ytdlp = spawn('yt-dlp', args);
  let outputFile = '';
  let allOutput = '';

  const capture = (data) => {
    const line = data.toString();
    allOutput += line;
    console.log(line);
    const merge = line.match(/Merging formats into "(.+?)"/);
    const dest = line.match(/Destination: (.+)/);
    if (merge) outputFile = merge[1].trim();
    else if (dest) outputFile = dest[1].trim();
  };

  ytdlp.stdout.on('data', capture);
  ytdlp.stderr.on('data', capture);

  ytdlp.on('close', (code) => {
    if (code !== 0) {
      return res.status(500).json({ error: 'Download failed', details: allOutput });
    }

    // fallback: pick newest file
    if (!outputFile || !fs.existsSync(outputFile)) {
      const files = fs.readdirSync(downloadsDir)
        .map(f => ({ name: f, time: fs.statSync(path.join(downloadsDir, f)).mtimeMs }))
        .sort((a, b) => b.time - a.time);
      if (files.length > 0) outputFile = path.join(downloadsDir, files[0].name);
    }

    if (!outputFile || !fs.existsSync(outputFile)) {
      return res.status(500).json({ error: 'File not found after download' });
    }

    const filename = path.basename(outputFile);
    const ext = path.extname(outputFile).slice(1).toLowerCase();
    const mime = {
      mp4: 'video/mp4', mp3: 'audio/mpeg',
      webm: 'video/webm', mkv: 'video/x-matroska'
    };

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', mime[ext] || 'application/octet-stream');
    res.setHeader('Content-Length', fs.statSync(outputFile).size);

    const stream = fs.createReadStream(outputFile);
    stream.pipe(res);
    stream.on('close', () => fs.unlink(outputFile, () => {}));
  });
});

module.exports = router;