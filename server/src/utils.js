const crypto = require('crypto');

// Keeps Nepali (Devanagari) letters and vowel signs (\p{M}) intact.
function slugify(text) {
  const base = String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 70);
  return `${base || 'story'}-${crypto.randomBytes(3).toString('hex')}`;
}

const pick = (obj, keys) =>
  keys.reduce((o, k) => {
    if (obj[k] !== undefined) o[k] = obj[k];
    return o;
  }, {});

const escapeXml = (s) =>
  String(s ?? '').replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { slugify, pick, escapeXml, escapeRegex };
