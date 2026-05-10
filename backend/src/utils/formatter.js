function getFormatFlag(format) {
  switch (format) {
    case 'mp3': return '-x --audio-format mp3';
    case 'webm': return '-f bestvideo[ext=webm]+bestaudio/best';
    default: return '-f bestvideo[ext=mp4]+bestaudio[ext=m4a]/best';
  }
}

module.exports = { getFormatFlag };