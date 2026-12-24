const { Article } = require('../models');
const { escapeXml } = require('../utils');

// GET /api/rss.xml : RSS 2.0 feed of the latest published stories
module.exports = async (req, res) => {
  const site = (process.env.PUBLIC_SITE_URL || 'http://localhost:5173').replace(/\/$/, '');
  const items = await Article.find({ status: 'published' })
    .sort({ publishedAt: -1 })
    .limit(30)
    .select('title titleEn summary summaryEn slug publishedAt category')
    .lean();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
<title>NP News</title>
<link>${site}</link>
<description>Latest news from NP News</description>
${items
  .map((a) => {
    const link = `${site}/article/${encodeURIComponent(a.slug)}`;
    return `<item>
<title>${escapeXml(a.titleEn || a.title)}</title>
<link>${link}</link>
<guid isPermaLink="true">${link}</guid>
<pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>
<category>${escapeXml(a.category)}</category>
<description>${escapeXml(a.summaryEn || a.summary)}</description>
</item>`;
  })
  .join('\n')}
</channel>
</rss>`;

  res.type('application/rss+xml').send(xml);
};
