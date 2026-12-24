const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { User, Article } = require('../models');
const auth = require('../middleware/auth');
const { pick } = require('../utils');

// Admin only: manage writer accounts.
router.use(auth('admin'));

const safe = (u) => ({ id: u._id, name: u.name, email: u.email, bio: u.bio, active: u.active, createdAt: u.createdAt });

router.get('/', async (req, res) => {
  const [writers, counts] = await Promise.all([
    User.find({ role: 'writer' }).sort({ createdAt: -1 }).lean(),
    Article.aggregate([{ $group: { _id: '$author', n: { $sum: 1 } } }]),
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c.n]));
  res.json(writers.map((w) => ({ ...safe(w), articles: map.get(String(w._id)) || 0 })));
});

router.post('/', async (req, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim();
  const email = String(b.email || '').toLowerCase().trim();
  const password = String(b.password || '');
  if (!name || !email || password.length < 8) {
    return res.status(400).json({ message: 'Name, email and a password of 8+ characters are required' });
  }
  if (await User.exists({ email })) return res.status(409).json({ message: 'A user with this email already exists' });
  const u = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 10),
    bio: String(b.bio || ''),
    role: 'writer',
  });
  res.status(201).json(safe(u));
});

router.put('/:id', async (req, res) => {
  const u = await User.findOne({ _id: req.params.id, role: 'writer' });
  if (!u) return res.status(404).json({ message: 'Writer not found' });
  const data = pick(req.body || {}, ['name', 'email', 'bio', 'active']);
  if (data.email) data.email = String(data.email).toLowerCase().trim();
  if (data.email && data.email !== u.email && (await User.exists({ email: data.email }))) {
    return res.status(409).json({ message: 'Email already in use' });
  }
  if (req.body?.password) {
    if (String(req.body.password).length < 8) return res.status(400).json({ message: 'Password must be 8+ characters' });
    data.password = await bcrypt.hash(String(req.body.password), 10);
  }
  u.set(data);
  await u.save();
  res.json(safe(u));
});

router.delete('/:id', async (req, res) => {
  const u = await User.findOne({ _id: req.params.id, role: 'writer' });
  if (!u) return res.status(404).json({ message: 'Writer not found' });
  const n = await Article.countDocuments({ author: u._id });
  if (n > 0) {
    return res.status(409).json({
      message: `This writer has ${n} article(s). Deactivate the writer, or reassign the articles first.`,
    });
  }
  await u.deleteOne();
  res.json({ ok: true });
});

module.exports = router;
