# Contributing to Snaplnk

Thanks for taking the time to contribute! 🎉 Snaplnk is a free, open-source
URL shortener with QR codes, bio pages and analytics. Every bug report, idea
and pull request helps.

By taking part you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to contribute

- 🐛 Report bugs, or confirm existing ones
- 💡 Suggest features
- 👤 Design a bio page template or a new block type
- 📊 Improve analytics charts
- 🧪 Add tests (Vitest)
- ♿ Improve accessibility and mobile layouts
- 📝 Improve docs
- ⭐ Star the repo and share it

## Reporting bugs

[Search existing issues](https://github.com/Hilal-11/snaplnk.io/issues) first,
then use the **Bug report** form. Include steps to reproduce, what you expected
and screenshots. **Don't include real links, emails or keys.**

Security problems go through [SECURITY.md](SECURITY.md), not public issues.

## Your first contribution

Look for [`good first issue`](https://github.com/Hilal-11/snaplnk.io/labels/good%20first%20issue)
or [`help wanted`](https://github.com/Hilal-11/snaplnk.io/labels/help%20wanted).
Comment on the issue to say you're working on it so nobody duplicates the work.

## Local setup

**Prerequisites:** Node.js 20+, npm, a free Supabase project and a free
Cloudinary account.

1. Fork the repo and clone your fork:

   ```bash
   git clone https://github.com/<your-username>/snaplnk.io.git
   cd snaplnk.io
   npm install
   ```

2. Copy the environment file and fill it in (each variable is explained inside):

   ```bash
   cp .env.example .env
   ```

3. Apply the database migrations:

   ```bash
   npx supabase link --project-ref your-project-ref
   npx supabase db push
   ```

4. Start the dev server and open http://localhost:3000:

   ```bash
   npm run dev
   ```

> **Note:** this project uses Next.js 16, which has breaking changes from
> older versions (for example `middleware.ts` is now `proxy.ts`). Check the
> guides in `node_modules/next/dist/docs/` before changing routing, caching or
> config.

## Project structure

| Path | What lives there |
|---|---|
| `app/[shortCode]/route.ts` | The redirect handler |
| `app/dashboard/` | Dashboard pages |
| `app/api/` | Route handlers (links, analytics, bio, track, admin) |
| `app/bio/[username]/` | Public bio pages |
| `components/dashboard/` | Dashboard UI, grouped by feature |
| `lib/validators/` | Zod schemas and URL safety checks |
| `lib/bio/` | Blocks, templates, themes, reserved usernames |
| `supabase/migrations/` | SQL schema |

**Adding a bio template?** Look at `lib/bio/templates/` and follow
`contact-card.ts`. Check it in light and dark, on mobile, and with long text.

## Coding guidelines

- **TypeScript, no `any`.** Validate all input with Zod at the API boundary.
- **Never trust a URL.** Destination URLs go through `validateDestinationUrl`
  in `lib/validators/url.ts`.
- **New routes or aliases:** any new top-level route must be added to the
  reserved list in `lib/bio/reserved.ts`, or a user could claim it as a short
  code.
- **Privacy:** never store raw IP addresses. Use the helpers in
  `lib/analytics/hash.ts`.
- **Database changes** go in a new timestamped file in `supabase/migrations/`
  with Row Level Security policies. Never edit a migration that has shipped.
- **Server work after the response** (logging, tracking) uses `after()` from
  `next/server`, so it isn't dropped on serverless.
- **Reuse UI** from `components/ui` and check light and dark mode.
- **No secrets in code.**

Before pushing, run:

```bash
npm run lint
npm test
npm run build
```

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org):

```
feat(qr): download QR codes as SVG
fix(redirect): show the expired page instead of looping
docs: explain Cloudinary setup
```

## Pull request process

1. Branch from `main`: `git checkout -b fix/short-description`.
2. Keep the PR focused on one change.
3. Fill in the PR template, link the issue (`Closes #123`) and add screenshots
   for UI changes.
4. Make sure lint, tests and build pass.
5. A maintainer reviews and squash-merges. 🎉

## License

By contributing, you agree that your contributions are licensed under the
[MIT License](LICENSE).
