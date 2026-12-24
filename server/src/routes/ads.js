const router = require('express').Router();
const { Ad, AdSetting, PLACEMENTS } = require('../models');
const auth = require('../middleware/auth');
const { pick } = require('../utils');

const FIELDS = ['title', 'image', 'linkUrl', 'placement', 'active', 'sortOrder'];

// Public: active ads for a placement
router.get('/', async (req, res) => {
  const q = { active: true };
  if (PLACEMENTS.includes(req.query.placement)) q.placement = req.query.placement;
  res.json(await Ad.find(q).sort({ sortOrder: 1, createdAt: -1 }).lean());
});

// Public: slider settings for every placement (defaults filled in)
router.get('/settings', async (req, res) => {
  const rows = await AdSetting.find().lean();
  const map = new Map(rows.map((r) => [r.placement, r]));
  res.json(
    PLACEMENTS.map((p) => ({
      placement: p,
      autoplay: map.get(p)?.autoplay ?? true,
      intervalSec: map.get(p)?.intervalSec ?? 5,
    }))
  );
});

// Admin only: change autoplay / speed of one slider
router.put('/settings/:placement', auth('admin'), async (req, res) => {
  const placement = req.params.placement;
  if (!PLACEMENTS.includes(placement)) return res.status(404).json({ message: 'Unknown placement' });
  const b = req.body || {};
  const data = {};
  if (typeof b.autoplay === 'boolean') data.autoplay = b.autoplay;
  if (b.intervalSec !== undefined) data.intervalSec = Math.min(60, Math.max(2, Number(b.intervalSec) || 5));
  const row = await AdSetting.findOneAndUpdate({ placement }, { $set: data }, { upsert: true, new: true, runValidators: true });
  res.json({ placement, autoplay: row.autoplay, intervalSec: row.intervalSec });
});

// Admin only
router.get('/all', auth('admin'), async (req, res) => {
  res.json(await Ad.find().sort({ placement: 1, sortOrder: 1 }).lean());
});

router.post('/', auth('admin'), async (req, res) => {
  const ad = await Ad.create(pick(req.body || {}, FIELDS));
  res.status(201).json(ad);
});

router.put('/:id', auth('admin'), async (req, res) => {
  const ad = await Ad.findByIdAndUpdate(req.params.id, pick(req.body || {}, FIELDS), {
    new: true,
    runValidators: true,
  });
  if (!ad) return res.status(404).json({ message: 'Ad not found' });
  res.json(ad);
});

router.delete('/:id', auth('admin'), async (req, res) => {
  await Ad.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
