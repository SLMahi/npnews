const router = require('express').Router();
const { Category, Article, CATEGORIES } = require('../models');
const auth = require('../middleware/auth');
const { pick } = require('../utils');

const DEFAULTS = {
  business: ['व्यापार', 'Business'], politics: ['राजनीति', 'Politics'], world: ['विश्व', 'World'],
  technology: ['प्रविधि', 'Technology'], health: ['स्वास्थ्य', 'Health'], sports: ['खेलकुद', 'Sports'],
  entertainment: ['मनोरञ्जन', 'Entertainment'], opinion: ['विचार', 'Opinion'],
};

// Creates the default categories the first time the list is requested
async function ensureDefaults() {
  if (await Category.exists({})) return;
  await Category.insertMany(
    CATEGORIES.map((key, i) => ({ key, nameNe: DEFAULTS[key][0], nameEn: DEFAULTS[key][1], sortOrder: i + 1 }))
  );
}

const cleanKey = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

// Public: active categories (reader site)
router.get('/', async (req, res) => {
  await ensureDefaults();
  res.json(await Category.find({ active: true }).sort({ sortOrder: 1, createdAt: 1 }).lean());
});

// Admin only: every category, including inactive ones
router.get('/all', auth('admin'), async (req, res) => {
  await ensureDefaults();
  res.json(await Category.find().sort({ sortOrder: 1, createdAt: 1 }).lean());
});

// Admin only
router.post('/', auth('admin'), async (req, res) => {
  await ensureDefaults();
  const data = pick(req.body || {}, ['nameNe', 'nameEn', 'sortOrder', 'active']);
  data.key = cleanKey(req.body?.key || req.body?.nameEn);
  if (!data.key || !data.nameNe) return res.status(400).json({ message: 'Nepali name and a valid English key are required' });
  if (await Category.exists({ key: data.key })) return res.status(409).json({ message: 'This category already exists' });
  res.status(201).json(await Category.create(data));
});

router.put('/:id', auth('admin'), async (req, res) => {
  const data = pick(req.body || {}, ['nameNe', 'nameEn', 'sortOrder', 'active']); // key is fixed after creation
  if (data.nameNe !== undefined && !String(data.nameNe).trim()) return res.status(400).json({ message: 'Nepali name is required' });
  const c = await Category.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!c) return res.status(404).json({ message: 'Category not found' });
  res.json(c);
});

router.delete('/:id', auth('admin'), async (req, res) => {
  const c = await Category.findById(req.params.id);
  if (!c) return res.status(404).json({ message: 'Category not found' });
  const n = await Article.countDocuments({ category: c.key });
  if (n > 0) {
    return res.status(409).json({ message: `${n} article(s) use this category. Edit the category instead, or move the articles first.` });
  }
  await c.deleteOne();
  res.json({ ok: true });
});

module.exports = router;
