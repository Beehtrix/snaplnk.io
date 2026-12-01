# Security Policy

Snaplnk redirects people to other websites and stores links, click data and
account details, so security problems can hurt real users. Thank you for
helping keep them safe.

## Supported versions

Snaplnk is deployed continuously from `main`. Only the latest code on `main`
(and the hosted app at https://snaplnk.pro) receives security fixes.

## Reporting a vulnerability

**Please do not open a public issue, discussion or pull request for security
problems.**

1. Go to the [Security tab](https://github.com/Hilal-11/snaplnk.io/security)
   of this repository.
2. Click **Report a vulnerability**.
3. Describe the issue, the affected route or file, steps to reproduce and the
   impact.

You can expect an acknowledgement within **3 working days**, an initial
assessment within **7 days**, and credit in the advisory unless you prefer to
stay anonymous.

## Scope

In scope:

- Open redirects, unsafe URL schemes, or bypassing destination URL validation
- Bypassing password protection, expiry or click limits on links
- Reading or changing another user's links, analytics or bio pages
  (Row Level Security bypasses)
- Hijacking reserved paths or aliases (for example `/dashboard`, `/bio`, `/api`)
- Authentication, OAuth callback and admin-panel access control
- XSS in bio pages, link titles or the dashboard
- Leaking visitor data (IP addresses, user agents) that should be hashed

Out of scope:

- People using Snaplnk to shorten links to bad sites (report abuse instead;
  see below)
- Missing security headers with no demonstrated impact
- Denial of service by volume or spam
- Vulnerabilities in third-party services themselves (Supabase, Cloudinary,
  Upstash, Vercel)

## Reporting abuse

To report a short link that leads to phishing, malware or other abuse, open a
private report the same way and include the short link. We disable abusive
links as quickly as we can.

## Safe harbor

We will not take action against anyone who researches and reports in good
faith: don't access or modify other users' data, don't degrade the service,
and give us reasonable time to fix the issue before disclosing it.
