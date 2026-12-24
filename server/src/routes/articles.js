const router = require('express').Router();
const mongoose = require('mongoose');
const { Article, Comment, Category } = require('../models');
const auth = require('../middleware/auth');
const { slugify, pick, escapeRegex } = require('../utils');

const LIST = 'slug title titleEn summary summaryEn category coverImage publishedAt views author';
const PER_PAGE = 25;
const WRITER_FIELDS = [
  'title', 'titleEn', 'summary', 'summaryEn', 'body', 'bodyEn', 'highlight', 'highlightEn',
  'category', 'coverImage', 'coverCaption', 'coverCaptionEn', 'images', 'status',
];
const ADMIN_FIELDS = [...WRITER_FIELDS, 'featured', 'justIn', 'author'];
const fieldsFor = (user) => (user.role === 'admin' ? ADMIN_FIELDS : WRITER_FIELDS);

// ---------- Public (reader website) ----------

router.get('/', async (req, res) => {
  const q = { status: 'published', publishedAt: { $lte: new Date() } };
  const { category, featured, justIn } = req.query;
  if (category) q.category = String(category).slice(0, 40);
  if (featured === 'true') q.featured = true;
  if (justIn === 'true') q.justIn = true;
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 80)), 'i');
    q.$or = [{ title: rx }, { titleEn: rx }, { summary: rx }, { summaryEn: rx }];
  }
  // Paged mode (listing pages): at most 25 per page, the rest on the next page
  if (req.query.page !== undefined) {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const [items, total] = await Promise.all([
      Article.find(q).sort({ publishedAt: -1 }).skip((page - 1) * PER_PAGE).limit(PER_PAGE)
        .select(LIST).populate('author', 'name').lean(),
      Article.countDocuments(q),
    ]);
    return res.json({ items, page, perPage: PER_PAGE, total, pages: Math.max(1, Math.ceil(total / PER_PAGE)) });
  }
  const limit = Math.min(Number(req.query.limit) || 12, 100);
  res.json(await Article.find(q).sort({ publishedAt: -1 }).limit(limit).select(LIST).populate('author', 'name').lean());
});

router.get('/most-read', async (req, res) => {
  res.json(
    await Article.find({ status: 'published' }).sort({ views: -1 }).limit(6).select(LIST).populate('author', 'name').lean()
  );
});

// ---------- Writer / admin management ----------

const isId = (id) => mongoose.isValidObjectId(id);

// Writers may only touch their own articles; admins may touch any.
async function loadOwned(req, res) {
  if (!isId(req.params.id)) {
    res.status(404).json({ message: 'Article not found' });
    return null;
  }
  const a = await Article.findById(req.params.id);
  if (!a) {
    res.status(404).json({ message: 'Article not found' });
    return null;
  }
  if (req.user.role !== 'admin' && String(a.author) !== req.user.id) {
    res.status(403).json({ message: 'You can only manage your own articles' });
    return null;
  }
  return a;
}

router.get('/manage/list', auth('writer', 'admin'), async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { author: req.user.id };
  res.json(
    await Article.find(filter).sort({ updatedAt: -1 }).select('-body -bodyEn').populate('author', 'name').lean()
  );
});

router.get('/manage/:id', auth('writer', 'admin'), async (req, res) => {
  const a = await loadOwned(req, res);
  if (a) res.json(a);
});

// The category must exist in the Category list (admin can add/edit categories)
async function checkCategory(data, res) {
  if (data.category === undefined) return true;
  if (!(await Category.exists({ key: data.category, active: true }))) {
    res.status(400).json({ message: 'Please choose a valid category' });
    return false;
  }
  return true;
}

router.post('/manage', auth('writer', 'admin'), async (req, res) => {
  const data = pick(req.body || {}, fieldsFor(req.user));
  if (!(await checkCategory(data, res))) return;
  data.author = req.user.role === 'admin' && data.author ? data.author : req.user.id;
  data.slug = slugify(data.titleEn || data.title);
  const article = await Article.create(data);
  res.status(201).json(article);
});

router.put('/manage/:id', auth('writer', 'admin'), async (req, res) => {
  const a = await loadOwned(req, res);
  if (!a) return;
  const data = pick(req.body || {}, fieldsFor(req.user));
  if (!(await checkCategory(data, res))) return;
  if (data.status === 'published' && a.status !== 'published') data.publishedAt = new Date();
  a.set(data);
  await a.save();
  res.json(a);
});

router.delete('/manage/:id', auth('writer', 'admin'), async (req, res) => {
  const a = await loadOwned(req, res);
  if (!a) return;
  await Promise.all([a.deleteOne(), Comment.deleteMany({ article: a._id })]);
  res.json({ ok: true });
});

// ---------- Single article (must stay last) ----------

router.get('/:slug', async (req, res) => {
  const a = await Article.findOneAndUpdate(
    { slug: req.params.slug, status: 'published' },
    { $inc: { views: 1 } },
    { new: true }
  )
    .populate('author', 'name bio')
    .lean();
  if (!a) return res.status(404).json({ message: 'Article not found' });

  const [related, prev, next] = await Promise.all([
    Article.find({ status: 'published', category: a.category, _id: { $ne: a._id } })
      .sort({ publishedAt: -1 }).limit(4).select(LIST).populate('author', 'name').lean(),
    Article.findOne({ status: 'published', publishedAt: { $lt: a.publishedAt } })
      .sort({ publishedAt: -1 }).select('slug title titleEn').lean(),
    Article.findOne({ status: 'published', publishedAt: { $gt: a.publishedAt } })
      .sort({ publishedAt: 1 }).select('slug title titleEn').lean(),
  ]);
  res.json({ article: a, related, prev, next });
});

module.exports = router;
