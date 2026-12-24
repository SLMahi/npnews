const router = require('express').Router();
const { SiteSetting } = require('../models');
const auth = require('../middleware/auth');

const CO_FIELDS = ['name', 'nameEn', 'registrationNo', 'registeredWith', 'registrationDate', 'panNo',
  'address', 'addressEn', 'phone', 'email', 'website'];

const load = () => SiteSetting.findOneAndUpdate(
  { key: 'main' }, { $setOnInsert: { key: 'main' } }, { upsert: true, new: true, setDefaultsOnInsert: true }
).lean();

const shape = (d) => ({
  logoType: d.logoType,
  logoText: d.logoText,
  logoImage: d.logoImage,
  company: d.company || {},
  editors: d.editors || [],
});

// Public: logo and company details (reader site and dashboard header)
router.get('/', async (req, res) => {
  res.json(shape(await load()));
});

// Admin only
router.put('/', auth('admin'), async (req, res) => {
  const b = req.body || {};
  const data = {};

  if (b.logoType !== undefined) {
    if (!['text', 'image'].includes(b.logoType)) return res.status(400).json({ message: 'Logo type must be text or image' });
    data.logoType = b.logoType;
  }
  if (b.logoText !== undefined) data.logoText = String(b.logoText).trim().slice(0, 40) || 'NP NEWS';
  if (b.logoImage !== undefined) data.logoImage = String(b.logoImage).slice(0, 300);

  if (b.company && typeof b.company === 'object') {
    for (const k of CO_FIELDS) {
      if (b.company[k] !== undefined) data[`company.${k}`] = String(b.company[k]).trim().slice(0, 300);
    }
  }
  if (Array.isArray(b.editors)) {
    data.editors = b.editors.slice(0, 20)
      .map((e) => ({ name: String(e?.name || '').trim().slice(0, 80), role: String(e?.role || '').trim().slice(0, 80) }))
      .filter((e) => e.name);
  }

  const current = await load();
  const type = data.logoType ?? current.logoType;
  const image = data.logoImage ?? current.logoImage;
  if (type === 'image' && !image) {
    return res.status(400).json({ message: 'Upload a logo image first, or switch to a text logo' });
  }

  const doc = await SiteSetting.findOneAndUpdate({ key: 'main' }, { $set: data }, { new: true, runValidators: true }).lean();
  res.json(shape(doc));
});

module.exports = router;
