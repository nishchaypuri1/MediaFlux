const { exec } = require('child_process');

function getMediaInfo(url) {
  return new Promise((resolve, reject) => {
    exec(`yt-dlp --dump-json "${url}"`, { maxBuffer: 1024 * 1024 * 10 }, (err, stdout) => {
      if (err) return reject(err);
      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error('Failed to parse media info'));
      }
    });
  });
}

module.exports = { getMediaInfo };