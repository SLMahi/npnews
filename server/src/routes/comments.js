const router = require('express').Router();
const { Article, Comment } = require('../models');
const auth = require('../middleware/auth');

// Public: only approved comments are visible to readers.
router.get('/', async (req, res) => {
  const slug = String(req.query.slug || '');
  const article = slug && (await Article.findOne({ slug }).select('_id').lean());
  if (!article) return res.json([]);
  res.json(
    await Comment.find({ article: article._id, approved: true })
      .sort({ createdAt: -1 }).limit(100).select('name message createdAt').lean()
  );
});

// Public: submit a comment (goes to moderation queue)
router.post('/', async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.status(201).json({ message: 'Thank you' }); // honeypot for bots
  const name = String(b.name || '').trim();
  const message = String(b.message || '').trim();
  if (name.length < 2 || message.length < 3) {
    return res.status(400).json({ message: 'Please enter your name and a comment' });
  }
  const article = await Article.findOne({ slug: String(b.slug || '') }).select('_id').lean();
  if (!article) return res.status(404).json({ message: 'Article not found' });
  await Comment.create({ article: article._id, name: name.slice(0, 60), message: message.slice(0, 1000) });
  res.status(201).json({ message: 'Submitted for approval' });
});

// Admin: moderation
router.get('/manage', auth('admin'), async (req, res) => {
  const s = req.query.status;
  const filter = s === 'approved' ? { approved: true } : s === 'pending' ? { approved: false } : {};
  res.json(
    await Comment.find(filter).sort({ createdAt: -1 }).limit(300)
      .populate('article', 'title titleEn slug').lean()
  );
});

router.patch('/manage/:id', auth('admin'), async (req, res) => {
  const c = await Comment.findByIdAndUpdate(
    req.params.id,
    { approved: !!req.body?.approved },
    { new: true }
  );
  if (!c) return res.status(404).json({ message: 'Comment not found' });
  res.json(c);
});

router.delete('/manage/:id', auth('admin'), async (req, res) => {
  await Comment.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
