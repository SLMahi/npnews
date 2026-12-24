# NP News — MERN News Platform

Three websites built from one GitHub repository, all talking to one API.

| Website | Folder | Who uses it | Vercel project |
|---|---|---|---|
| **Reader site** (public news site) | `reader/` | Readers | `np-news-reader` |
| **Admin dashboard** | `dashboard/` (`VITE_ROLE=admin`) | Admin only | `np-news-admin` |
| **Writer dashboard** | `dashboard/` (`VITE_ROLE=writer`) | Writers | `np-news-writer` |
| **API** | `server/` | Used by all three | `np-news-api` |

Stack: MongoDB Atlas · Express 5 · React 18 (Vite) · Node 18+ · JWT auth · deployed on Vercel from GitHub.

---

## 1. What is included

**Admin (`VITE_ROLE=admin`)**
- Add, modify, update and delete writers (disable a writer instead of deleting when they have articles).
- Add, modify, update and delete **any** article; reassign authors; mark articles *Featured* (homepage carousel) or *Just In*.
- Add, modify, update, pause and delete advertisements. Ads rotate in auto-sliding sliders; autoplay and speed are set per placement under **Advertisements → Slider settings**. Placements: pop-up (whole site), hero, below hero, below Featured carousel, sidebar, between sections, article top, article body, article sidebar, article sidebar between categories, footer.
- **Logo & Company** tab: switch the site logo between a text logo and an uploaded image (used in the header, footer, and loading animation), and edit the company details and editorial board shown in the footer.
- Add, edit, show/hide and delete news **categories** (Nepali and English names) under the **Categories** tab.
- Approve or unapprove reader comments (filter: pending / approved / all), and delete them.

**Writer (`VITE_ROLE=writer`)**
- Add, modify and update **their own** articles only. The server blocks edits to anyone else's article.
- Choose a highlight quote, a main story image, and sub-images with captions placed after any paragraph.
- Save as draft or publish.

**Reader site**
- Nepali is the default language, with an **English / नेपाली** switch. Each article can carry an English version of its title, summary, body, captions and highlight; when English is missing, the Nepali text is shown.
- Creamy-white default theme, with a **dark mode** that uses warm charcoal rather than pure black.
- Sections: Hero slider + Most Read · Just In · Featured Stories carousel · Business · Political · More Sections (grid by topic) · Newsletter banner · The Latest carousel · Footer (newsletter, quick links, about, copyright).
- Stories list pages show 25 per page, with previous/next paging.
- Single article page: headline, summary, byline, read time, share bar, main image, body with sub-images and a pull quote, previous/next links, related stories, comments (approved only), sidebar.
- Sharing: Facebook, X, WhatsApp, Email, Instagram, copy link, and RSS.
- RSS 2.0 feed at `/api/rss.xml`.
- Copy protection (see the limits section below).
- Colours: primary `#722a37`, accent `#7d9eb9`. Fonts: Inter (Latin) and Noto Sans Devanagari (Nepali).

---

## 2. Local setup

Requirements: Node.js 18 or newer, and a MongoDB Atlas cluster (free tier is fine).

```bash
# 1. API
cd server
cp .env.example .env          # fill in MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run seed                  # creates the first admin (and demo content if SEED_DEMO=true)
npm run dev                   # http://localhost:4000

# 2. Reader site (new terminal)
cd reader
cp .env.example .env          # VITE_API_URL=http://localhost:4000
npm install
npm run dev                   # http://localhost:5173

# 3. Dashboard (new terminal). Use two .env files or switch VITE_ROLE to test each role.
cd dashboard
cp .env.example .env          # VITE_ROLE=admin  (or writer)
npm install
npm run dev                   # http://localhost:5174 (Vite will pick a free port)
```

Writers are created from the admin dashboard → **Writers** → **Add writer**. Writers then log in on the writer site.

---

## 3. Deploy to Vercel through GitHub

### Step A: Database (MongoDB Atlas)
1. Create a free cluster at mongodb.com/atlas.
2. **Database Access:** create a user with a password.
3. **Network Access:** add `0.0.0.0/0` (Vercel functions have changing IPs).
4. **Connect → Drivers:** copy the connection string. Replace `<password>` and add `/np_news` before the `?`.

### Step B: GitHub
```bash
git init
git add .
git commit -m "NP News platform"
git branch -M main
git remote add origin https://github.com/<you>/np-news.git
git push -u origin main
```

### Step C: Create four Vercel projects (all from the same repo)
In Vercel: **Add New → Project → Import** the repo four times. For each project set **Root Directory** and **Environment Variables** as below. Framework preset can be *Vite* for the three frontends and *Other* for the API.

**1. API → Root Directory: `server`**

| Variable | Value |
|---|---|
| `MONGODB_URI` | your Atlas string |
| `JWT_SECRET` | a long random string (at least 32 characters) |
| `CLIENT_ORIGINS` | the three frontend URLs, comma-separated (fill in after step 2–4 if needed) |
| `PUBLIC_SITE_URL` | the reader site URL |

**2. Reader → Root Directory: `reader`**

| Variable | Value |
|---|---|
| `VITE_API_URL` | the API URL, e.g. `https://np-news-api.vercel.app` |
| `VITE_CONTACT_EMAIL` | your contact email |

**3. Admin → Root Directory: `dashboard`**

| Variable | Value |
|---|---|
| `VITE_ROLE` | `admin` |
| `VITE_API_URL` | the API URL |
| `VITE_READER_URL` | the reader URL |

**4. Writer → Root Directory: `dashboard`** (same repo, second project)

| Variable | Value |
|---|---|
| `VITE_ROLE` | `writer` |
| `VITE_API_URL` | the API URL |
| `VITE_READER_URL` | the reader URL |

Deploy all four. Then set `CLIENT_ORIGINS` on the API project to the exact URLs of the reader, admin and writer deployments, and redeploy the API.

### Step D: Create the admin account (one time)
Run the seed once against your Atlas database from your computer:
```bash
cd server
# .env must contain MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD
npm run seed
```
Then log in at the **admin** URL with `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Change the password later from the database or add a password-change feature.

### Step E: Check it works
- `https://<api>/api/health` returns `{"ok":true}`.
- `https://<api>/api/rss.xml` returns XML.
- Log in to admin, add a writer, log in as that writer, publish an article, approve a comment, and confirm the article appears on the reader site.

Any push to `main` on GitHub redeploys all four projects automatically.

---

## 4. Important limits and recommendations

- **Copy protection is best-effort.** Text, right-click and common shortcuts are blocked on article pages, but no website can fully stop copying. Anything shown on screen can be copied with a screenshot or the browser's own menus. The strongest practical protections are (a) watermarking images, and (b) legal terms. The code makes casual copying harder, not impossible.
- **Images are stored in MongoDB** as base64 (about 2.5 MB per image, resized in the browser). This keeps deployment simple. For a high-traffic production news site, move uploads to Cloudinary or S3. Only `routes/media.js` needs changing.
- **English translation** is entered by writers (fields marked "English, optional"). Automatic machine translation is not included; it would need a paid translation API key.
- **Instagram** has no public web share URL, so the Instagram button copies the link and opens Instagram for pasting.
- **Comments and subscribers** have basic spam protection (a hidden honeypot field and length checks). For heavier traffic, add rate limiting (for example, `express-rate-limit`) and a CAPTCHA.
- **Serverless cold starts:** the first API request after a quiet period can take a second or two.
- **Before launch:** replace the placeholder privacy text on `/privacy`, set real contact details in `VITE_CONTACT_EMAIL`, and delete the demo writer if you seeded demo content.

## 5. Project structure

```
np-news/
├── server/                 Express 5 API (deployed as a Vercel function)
│   ├── api/index.js        Vercel entry point
│   ├── vercel.json         routes all /api/* requests to the function
│   └── src/
│       ├── app.js, db.js, server.js, seed.js, utils.js
│       ├── models/index.js User, Article, Ad, Comment, Media, Subscriber
│       ├── middleware/auth.js   JWT + role check (admin / writer)
│       └── routes/         auth, writers, articles, ads, comments, media, subscribe, rss
├── reader/                 Public news site (React + Vite)
│   └── src/
│       ├── i18n.js         Nepali (default) and English text
│       ├── context.jsx     language and theme state
│       ├── pages/          Home, Article, Listing, Privacy
│       ├── components/     Header, Footer, HeroSlider, Carousel, ArticleCard, ShareBar, CommentSection, AdSlot, Newsletter
│       └── styles.css      cream/dark themes, colours, layout
└── dashboard/              Admin and writer panels (one codebase, two deployments)
    └── src/
        ├── App.jsx         login + tabs (admin tabs or writer tabs)
        ├── pages/          Login, Articles, ArticleEditor, Writers, Ads, Comments
        └── api.js          API client, image resizing and upload
```

Writers can only edit their own articles and cannot set Featured or Just In. Those are admin decisions. Writers do set the highlight quote, the main image and the sub-images.
# npnews
