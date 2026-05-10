const fs = require('fs');
const path = require('path');

function cleanDownloads(folder) {
  fs.readdir(folder, (err, files) => {
    if (err) return;
    files.forEach(file => {
      const filePath = path.join(folder, file);
      fs.stat(filePath, (err, stats) => {
        if (err) return;
        const ageMinutes = (Date.now() - stats.mtimeMs) / 60000;
        if (ageMinutes > 30) fs.unlink(filePath, () => {});
      });
    });
  });
}

module.exports = { cleanDownloads };