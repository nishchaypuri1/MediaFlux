const express = require('express');
const router = express.Router();
const { getMediaInfo } = require('../services/universal');

router.post('/', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  try {
    const info = await getMediaInfo(url);
    res.json({
      title: info.title,
      thumbnail: info.thumbnail,
      duration: info.duration,
      platform: info.extractor,
      formats: info.formats?.map(f => ({
        format_id: f.format_id,
        ext: f.ext,
        quality: f.quality,
        resolution: f.resolution
      }))
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch media info', details: err.message });
  }
});

module.exports = router;