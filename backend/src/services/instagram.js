const { exec } = require('child_process');

function downloadInstagram(url) {
  return new Promise((resolve, reject) => {
    exec(`yt-dlp "${url}"`, (err, stdout) => {
      if (err) return reject(err);
      resolve(stdout);
    });
  });
}

module.exports = { downloadInstagram };