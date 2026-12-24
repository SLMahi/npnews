// Usage: npm run seed   (requires MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD in .env)
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { User, Article } = require('./models');
const { slugify } = require('./utils');

const DEMO = [
  {
    title: 'अर्थतन्त्रमा सुधारका संकेत देखिए',
    titleEn: 'Signs of Recovery Appear in the Economy',
    summary: 'निर्यात र विप्रेषण आप्रवाह बढ्दा व्यापारी वर्गमा आशा जागेको छ।',
    summaryEn: 'Rising exports and remittance inflows have brought renewed optimism to businesses.',
    body: 'पछिल्लो त्रैमासिक तथ्याङ्कले निर्यातमा उल्लेख्य वृद्धि भएको देखाएको छ। यससँगै विप्रेषण आप्रवाह पनि बढेको छ।\n\nविज्ञहरूका अनुसार यो प्रवृत्ति कायम रहे आगामी वर्ष आर्थिक वृद्धिदर सुधार्न सकिन्छ। तर लगानी वातावरण र ऊर्जा आपूर्तिजस्ता चुनौती अझै बाँकी छन्।',
    bodyEn: 'Export figures for the latest quarter rose significantly, and remittance inflows also increased.\n\nAnalysts say that if the trend continues, economic growth could improve next year. However, the investment climate and energy supply remain major challenges.',
    highlight: 'अर्थतन्त्र सुधारको बाटोमा छ, तर यात्रा लामो छ।',
    highlightEn: 'The economy is on the path to recovery, but the journey is long.',
    category: 'business', featured: true,
  },
  {
    title: 'स्वास्थ्य सेवा विस्तारका नयाँ योजना',
    titleEn: 'New Plans to Expand Health Services',
    summary: 'ग्रामीण क्षेत्रमा प्राथमिक स्वास्थ्य केन्द्र थप्ने योजना सार्वजनिक गरिएको छ।',
    summaryEn: 'Plans to add primary health centres in rural areas have been announced.',
    body: 'स्वास्थ्य मन्त्रालयले ग्रामीण क्षेत्रमा प्राथमिक स्वास्थ्य केन्द्रहरू विस्तार गर्ने योजना सार्वजनिक गरेको छ।\n\nयोजनाअन्तर्गत प्रशिक्षित जनशक्ति परिचालन र औषधि आपूर्ति सुधार गरिने जनाइएको छ।',
    bodyEn: 'The Ministry of Health has announced plans to expand primary health centres in rural areas.\n\nUnder the plan, trained manpower will be deployed and the medicine supply will be improved.',
    category: 'health', featured: true, justIn: true,
  },
  {
    title: 'संसदमा नयाँ विधेयक दर्ता',
    titleEn: 'New Bill Registered in Parliament',
    summary: 'स्थानीय तहको अधिकारसम्बन्धी विधेयक छलफलका लागि प्रस्तुत भएको छ।',
    summaryEn: 'A bill on local government powers has been tabled for discussion.',
    body: 'संसद सचिवालयमा स्थानीय तहको अधिकारसम्बन्धी विधेयक दर्ता भएको छ।\n\nसम्बन्धित समितिले आगामी हप्ता सार्वजनिक सुनुवाइ गर्ने तयारी गरेको छ।',
    bodyEn: 'A bill concerning the powers of local governments has been registered at the parliamentary secretariat.\n\nThe relevant committee is preparing to hold a public hearing next week.',
    category: 'politics',
  },
];

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD');

  if (await User.exists({ role: 'admin' })) {
    console.log('Admin already exists, skipping.');
  } else {
    await User.create({
      name: 'Site Admin',
      email: ADMIN_EMAIL,
      password: await bcrypt.hash(ADMIN_PASSWORD, 10),
      role: 'admin',
    });
    console.log(`Admin created: ${ADMIN_EMAIL}`);
  }

  if (process.env.SEED_DEMO === 'true') {
    let writer = await User.findOne({ email: 'writer@demo.np' });
    if (!writer) {
      writer = await User.create({
        name: 'Demo Writer',
        email: 'writer@demo.np',
        password: await bcrypt.hash('writer1234', 10),
        role: 'writer',
        bio: 'Demo writer account. Delete me in production.',
      });
    }
    if ((await Article.countDocuments()) === 0) {
      await Article.insertMany(DEMO.map((d) => ({ ...d, author: writer._id, slug: slugify(d.titleEn), status: 'published' })));
      console.log('Demo articles created.');
    }
  }
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
