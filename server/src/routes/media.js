const router = require('express').Router();
const mongoose = require('mongoose');
const { Media } = require('../models');
const auth = require('../middleware/auth');

const DATA_URL = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/;
const MAX_BASE64 = 3_600_000; // ~2.5 MB of image after encoding

// Writers and admins upload images (sent as data URLs, already resized in the browser)
router.post('/', auth('writer', 'admin'), async (req, res) => {
  const m = DATA_URL.exec(req.body?.data || '');
  if (!m) return res.status(400).json({ message: 'Upload a JPG, PNG, WEBP or GIF image' });
  if (m[2].length > MAX_BASE64) return res.status(413).json({ message: 'Image is too large (max ~2.5 MB)' });
  const doc = await Media.create({ mime: m[1], data: m[2], createdBy: req.user?.id });
  res.status(201).json({ url: `/api/media/${doc._id}` });
});

// Public: serve the image bytes
router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).end();
  const m = await Media.findById(req.params.id).select('mime data').lean();
  if (!m) return res.status(404).end();
  res.set('Content-Type', m.mime);
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.send(Buffer.from(m.data, 'base64'));
});

module.exports = router;
