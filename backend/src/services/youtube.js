const { exec } = require('child_process');

function downloadYouTube(url, format = 'mp4') {
  return new Promise((resolve, reject) => {
    const cmd = format === 'mp3'
      ? `yt-dlp -x --audio-format mp3 "${url}"`
      : `yt-dlp -f best "${url}"`;
    exec(cmd, (err, stdout) => {
      if (err) return reject(err);
      resolve(stdout);
    });
  });
}

module.exports = { downloadYouTube };