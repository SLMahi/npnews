const express = require('express');
const cors = require('cors');
const { connectDB } = require('./db');

const app = express();

const origins = (process.env.CLIENT_ORIGINS || '*').split(',').map((s) => s.trim());
app.use(cors({ origin: origins.includes('*') ? true : origins }));
app.use(express.json({ limit: '4.5mb' }));
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/writers', require('./routes/writers'));
app.use('/api/articles', require('./routes/articles'));
app.use('/api/ads', require('./routes/ads'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/site', require('./routes/site'));
app.use('/api/comments', require('./routes/comments'));
app.use('/api/media', require('./routes/media'));
app.use('/api/subscribe', require('./routes/subscribe'));
app.get('/api/rss.xml', require('./routes/rss'));

app.use((req, res) => res.status(404).json({ message: 'Not found' }));

app.use((err, req, res, next) => {
  const status =
    err.status ||
    (err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500);
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? 'Server error' : err.message });
});

module.exports = app;
