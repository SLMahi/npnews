const mongoose = require('mongoose');
const { Schema, model, models } = mongoose;

const CATEGORIES = ['business', 'politics', 'world', 'technology', 'health', 'sports', 'entertainment', 'opinion'];
const PLACEMENTS = [
  'hero', 'below_hero', 'below_carousel', 'sidebar', 'between_sections', 'article_top',
  'article_body', 'article_sidebar', 'article_sidebar_between', 'footer', 'popup',
];

const User = models.User || model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'writer'], default: 'writer' },
  bio: { type: String, default: '' },
  active: { type: Boolean, default: true },
}, { timestamps: true }));

const Article = models.Article || model('Article', new Schema({
  slug: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true, trim: true },          // Nepali
  titleEn: { type: String, default: '' },
  summary: { type: String, default: '' },
  summaryEn: { type: String, default: '' },
  body: { type: String, required: true },                        // paragraphs separated by a blank line
  bodyEn: { type: String, default: '' },
  highlight: { type: String, default: '' },                      // writer-chosen pull quote
  highlightEn: { type: String, default: '' },
  category: { type: String, required: true, index: true },        // must match a Category key
  coverImage: { type: String, default: '' },                     // main story image (/api/media/:id)
  coverCaption: { type: String, default: '' },
  coverCaptionEn: { type: String, default: '' },
  images: [{
    url: String,
    caption: String,
    captionEn: String,
    afterParagraph: { type: Number, default: 0 },                // 0-based paragraph index
  }],
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  status: { type: String, enum: ['draft', 'published'], default: 'published' },
  featured: { type: Boolean, default: false },                   // admin: homepage carousel
  justIn: { type: Boolean, default: false },                     // admin: "Just In" block
  views: { type: Number, default: 0 },
  publishedAt: { type: Date, default: Date.now },
}, { timestamps: true }));

const Ad = models.Ad || model('Ad', new Schema({
  title: { type: String, required: true },
  image: { type: String, required: true },
  linkUrl: { type: String, default: '' },
  placement: { type: String, enum: PLACEMENTS, required: true },
  active: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true }));

const Category = models.Category || model('Category', new Schema({
  key: { type: String, required: true, unique: true, lowercase: true, trim: true },
  nameNe: { type: String, required: true, trim: true },
  nameEn: { type: String, default: '', trim: true },
  sortOrder: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
}, { timestamps: true }));

// One settings row per ad placement: each slider is controlled separately.
const AdSetting = models.AdSetting || model('AdSetting', new Schema({
  placement: { type: String, enum: PLACEMENTS, required: true, unique: true },
  autoplay: { type: Boolean, default: true },
  intervalSec: { type: Number, default: 5, min: 2, max: 60 },
}, { timestamps: true }));

// Single document (key "main"): site logo and company details, edited in admin.
const SiteSetting = models.SiteSetting || model('SiteSetting', new Schema({
  key: { type: String, default: 'main', unique: true },
  logoType: { type: String, enum: ['text', 'image'], default: 'text' },
  logoText: { type: String, default: 'NP NEWS' },
  logoImage: { type: String, default: '' },
  company: {
    name: { type: String, default: '' },
    nameEn: { type: String, default: '' },
    registrationNo: { type: String, default: '' },
    registeredWith: { type: String, default: '' },
    registrationDate: { type: String, default: '' },
    panNo: { type: String, default: '' },
    address: { type: String, default: '' },
    addressEn: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    website: { type: String, default: '' },
  },
  editors: [{ name: String, role: String, _id: false }],
}, { timestamps: true }));

const Comment = models.Comment || model('Comment', new Schema({
  article: { type: Schema.Types.ObjectId, ref: 'Article', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 60 },
  message: { type: String, required: true, trim: true, maxlength: 1000 },
  approved: { type: Boolean, default: false, index: true },
}, { timestamps: true }));

const Media = models.Media || model('Media', new Schema({
  mime: String,
  data: String, // base64
  createdBy: Schema.Types.ObjectId,
}, { timestamps: true }));

const Subscriber = models.Subscriber || model('Subscriber', new Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
}, { timestamps: true }));

module.exports = { User, Article, Ad, AdSetting, Category, SiteSetting, Comment, Media, Subscriber, CATEGORIES, PLACEMENTS };
