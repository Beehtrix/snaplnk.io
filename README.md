<div align="center">

<img src="public/snaplinklogodark.svg" alt="Snaplnk logo" width="64" height="64" />

# Snaplnk.io

### Short links, QR codes and link-in-bio pages, with analytics, in one dashboard.

**A free, open-source URL shortener.** Make a short link in one click, get a QR code with it, build a link-in-bio page, and see who clicks, from where and on what device.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![GitHub stars](https://img.shields.io/github/stars/Hilal-11/snaplnk.io?style=social)](https://github.com/Hilal-11/snaplnk.io/stargazers)

[Live app](https://snaplnk.pro) · [Features](#-features) · [Screenshots](#-screenshots) · [Quick start](#-quick-start) · [Contributing](#-contributing) · [Roadmap](#-roadmap)

<br />

<img src="docs/screenshots/qr-codes.png" alt="Snaplnk QR codes dashboard" width="100%" />

</div>

---

## ✨ Features

| | |
|---|---|
| 🔗 **Short links** | One-click short links with 7-character codes (no look-alike characters like `0/O` or `1/l`), or your own custom alias. |
| 📱 **QR codes** | Every link gets a QR code. Grid, compact and list views; filter by active, disabled, expired or hidden; download as PNG. |
| 👤 **Bio pages** | Link-in-bio pages at `/bio/your-name` with a block editor and templates: Blank, Link Hub and Contact Card (with vCard). Unlimited and free. |
| 📊 **Analytics** | Clicks over 7, 30 or 90 days, device breakdown, top countries, referrers, and unique visitors. Bots are detected and left out of the counts. |
| 🏷️ **Organise** | Tags, archive, soft delete with restore, expiry dates and click limits. |
| ⚡ **Fast to use** | Command palette (<kbd>Ctrl</kbd> + <kbd>K</kbd>), one "Create" button for links, QR codes and bio pages, light and dark themes. |
| 🔒 **Privacy-friendly** | Raw IP addresses are never stored: visitors are counted with salted hashes, and site analytics skip Do Not Track and GPC visitors. |
| 🛡️ **Safe by default** | Destination URLs are validated (no `javascript:` or private-network addresses), creation is rate limited, and Row Level Security protects data. |
| 🧑‍💼 **Admin panel** | Users, links, events and audit log for operators, with CSV export. |

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/bio-pages.png" alt="Bio pages with templates" />
      <p align="center"><b>Bio pages</b>: start from a template, publish in one click</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/analytics-dark.png" alt="Analytics in dark mode" />
      <p align="center"><b>Analytics</b>: clicks, devices and countries</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/qr-codes-dark.png" alt="QR codes list view in dark mode" />
      <p align="center"><b>QR codes</b>: list view, dark mode</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/create.png" alt="Create a short link, QR code or bio page" />
      <p align="center"><b>Create</b>: a short link, QR code or bio page</p>
    </td>
  </tr>
</table>

---

## 🚀 Quick start

### Prerequisites

- **Node.js 20+** and npm
- A free **[Supabase](https://supabase.com)** project (Postgres + Auth)
- A free **[Cloudinary](https://cloudinary.com)** account (stores QR code images)
- *Optional:* an **[Upstash Redis](https://upstash.com)** database for rate limiting. Without it, an in-memory limiter is used.

### 1. Clone and install

```bash
git clone https://github.com/Hilal-11/snaplnk.io.git
```

```bash
cd snaplnk.io && npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Fill in the values. Every variable is explained in [`.env.example`](.env.example):

| Variable | Required | What it's for |
|---|---|---|
| `NEXT_PUBLIC_BASE_URL`, `NEXT_PUBLIC_SITE_URL` | ✅ | Origin used for short links, sitemap and auth redirects |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase project |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Server-only: tracking pipeline and admin |
| `CLOUDINARY_*` | ✅ | QR code image hosting |
| `ANALYTICS_SALT` | ✅ | Salt for hashing visitor IPs (32+ random characters) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Optional | Shared rate limiting |
| `ADMIN_EMAILS`, `ADMIN_SESSION_SECRET` | Optional | Admin panel access |

> Never commit `.env` files. They are already in `.gitignore`.

### 3. Set up the database

Enable **Email**, and optionally **Google** and **GitHub**, providers in Supabase Auth. Then apply the migrations in [`supabase/migrations`](supabase/migrations):

```bash
npx supabase link --project-ref your-project-ref
```

```bash
npx supabase db push
```

> ⚠️ **Known gap:** the core `links` and `click_events` tables and their RPC functions are not in the migrations yet, so a fresh database is incomplete. Adding them is [issue #18](https://github.com/Hilal-11/snaplnk.io/issues/18); help is very welcome.

### 4. Run it

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run the Vitest suite (260+ tests) |
| `npm run test:watch` | Tests in watch mode |

---

## 🛠 Tech stack

| Layer | Tools |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router), [React 19](https://react.dev), TypeScript |
| Styling & UI | [Tailwind CSS 4](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com), Base UI, [Motion](https://motion.dev), Lucide and React Icons |
| Data & auth | [Supabase](https://supabase.com): Postgres, Auth (email, Google, GitHub), Row Level Security, RPC functions |
| Short codes | nanoid with an unambiguous alphabet |
| QR codes | `qrcode`, hosted on Cloudinary |
| Analytics | `@vercel/functions` geolocation, `ua-parser-js`, `isbot`, Recharts |
| Rate limiting | Upstash Redis (`@upstash/ratelimit`) with in-memory fallback |
| Validation | Zod 4 |
| Tests | Vitest |
| Hosting | [Vercel](https://vercel.com) |

---

**Creating a link:** `POST /api/links` validates the destination URL, checks the custom alias against reserved words, generates a short code, renders the QR code, uploads it to Cloudinary and stores the link.

## 📁 Project structure

```text
app/
  [shortCode]/        redirect handler for short links
  bio/[username]/     public bio pages
  dashboard/          links, QR codes, bio pages, analytics, tags, settings…
  admin/              admin panel (users, links, events, audit log)
  api/                links, analytics, bio, track, account, admin
  (auth)/, auth/      sign up / sign in, OAuth callback
components/
  dashboard/          dashboard UI by feature (links, bio, analytics, settings…)
  landing/            marketing site
  bio/                bio page renderer
lib/
  validators/         Zod schemas and URL safety checks
  bio/                blocks, templates, themes, reserved names, publishing
  analytics/          event tracking and hashing
  admin/              access control, queries, CSV export
  supabase/           browser, server and admin clients
supabase/
  migrations/         SQL schema
  tests/              RLS and query tests
proxy.ts              session refresh and route protection
```

---

## ⚡ Caching

| What | Where | Kept for | Cleared by |
| --- | --- | --- | --- |
| Page frames | Next.js static shells (`cacheComponents`) | until the next deploy | deploy |
| Links, stats, clicks, bio page list | Browser memory (SWR, `lib/dashboard`) | while the tab is open, refreshed in the background | edits in the dashboard, sign out |
| Short-link lookups, stats and daily clicks | Upstash Redis (`lib/cache`) | 60 seconds | `forgetLinks()` |
| Public bio pages | Next.js `use cache` (tag `bio:<username>`) | refreshed after 60 seconds, dropped after 10 minutes | `expireBioPage()` |
| Admin charts | Next.js `use cache: remote` (tag `admin-stats`) | refreshed after 60 seconds, dropped after 5 minutes | admin delete actions |

Rules when adding code:

- A route that creates, changes or deletes links must call `forgetLinks(userId, shortCodes)`.
- A route that publishes, unpublishes or deletes a bio page must call `expireBioPage(username)`.
- Change links through the API, not straight from the browser, or the redirect cache won't know.
- Private data never goes into a shared server cache without the user id in its key.
- Dashboard pages read data with the hooks in `hooks/useDashboardData.ts` and `useLinks`.
- Check the login with `getCurrentUser()` / `requireRealUser()` (reads the token, no network). Use `requireRealUser({ fresh: true })` for actions that can't be undone.
- If Redis is missing or slow, everything still works from the database.

---

## 🤝 Contributing

Contributions of every size are welcome: bug fixes, bio page templates, analytics charts, tests and docs.

1. Read the **[contributing guide](CONTRIBUTING.md)** and our **[Code of Conduct](CODE_OF_CONDUCT.md)**.
2. Pick an issue labelled **[`good first issue`](https://github.com/Hilal-11/snaplnk.io/labels/good%20first%20issue)** and comment that you're on it.
3. Fork, branch, make your change, and check that `npm run lint` and `npm test` pass.
4. Open a pull request using the template.

Found a security problem? Please follow the **[security policy](SECURITY.md)** and report it privately.

---

## 🗺 Roadmap

- [x] Short links with custom aliases, expiry and click limits
- [x] QR codes for every link
- [x] Bio pages with templates
- [x] Click analytics (devices, countries, referrers)
- [x] Tags, archive, trash, admin panel
- [ ] [Password-protected links](https://github.com/Hilal-11/snaplnk.io/issues/16)
- [ ] [Custom domains](https://github.com/Hilal-11/snaplnk.io/issues/31)
- [ ] [QR code styling and SVG download](https://github.com/Hilal-11/snaplnk.io/issues/29)
- [ ] [UTM builder](https://github.com/Hilal-11/snaplnk.io/issues/30)
- [ ] [Public API with API keys](https://github.com/Hilal-11/snaplnk.io/issues/32)
- [ ] [Bio page image uploads](https://github.com/Hilal-11/snaplnk.io/issues/33) and [view analytics](https://github.com/Hilal-11/snaplnk.io/issues/34)

See the full **[🗺️ Roadmap](https://github.com/Hilal-11/snaplnk.io/issues/38)**.

---

## ⭐ Support

If Snaplnk is useful to you, **give it a star**. It helps more people find the project.

[![Star on GitHub](https://img.shields.io/github/stars/Hilal-11/snaplnk.io?style=for-the-badge&logo=github)](https://github.com/Hilal-11/snaplnk.io/stargazers)

---

## 📜 License

[MIT](LICENSE). Free to use, modify and self-host.

<div align="center">
<br />
Made in Kashmir by <a href="https://github.com/Hilal-11">Hilal</a> and contributors.
</div>
