# Production launch runbook

## Release procedure

1. Create a pull request into `develop`, validate the Vercel Preview deployment, then merge to `main`.
2. Confirm Vercel Production has `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `AUTH_SECRET`, `CRON_SECRET`, Cloudinary values, `OPENAI_API_KEY`, and `APP_URL=https://www.theinfomix.com`.
3. Confirm `DATABASE_URL` uses Neon pooling and `DATABASE_URL_UNPOOLED` is used only by `prisma migrate deploy`.
4. Deploy `main`. The Vercel build runs migrations, generates Prisma Client, then runs the Next.js production build. Never use `prisma db push` in production.
5. Inspect the deployment log for successful migration application and run the smoke checks below.

## Smoke checks

- `/`, `/latest`, `/search`, an approved article, `/country-guides`, `/robots.txt`, `/sitemap-index.xml`, and `/api/health` return successfully.
- Confirm `/admin` redirects to `/admin/login` without a valid session.
- Sign in with a non-production test account; verify role restrictions before using a production account.
- Create a test draft, submit it, approve it using an editor account, publish it, and confirm it appears publicly. Archive the test article afterwards.
- Upload a harmless image to Cloudinary, confirm it is listed in Media, then delete it only after its usage count is zero.
- Open a published article and verify a daily metric is recorded. Do not use public comments as a production smoke test without an approved test identity.

## SEO and domain checklist

- Configure both `theinfomix.com` and `www.theinfomix.com` in Vercel. Set `www.theinfomix.com` as the canonical production domain and redirect the alternate hostname permanently.
- Verify HTTPS, `robots.txt`, `/sitemap-index.xml`, each `/sitemaps/*.xml` file, canonical tags, Open Graph tags, Article JSON-LD, and `hreflang` tags.
- Add the sitemap index to Google Search Console. Add the selected analytics provider only after its privacy and consent requirements are approved.

## Database backup and recovery

- Use Neon point-in-time restore/branching according to the plan retained by the Neon account. Create a protected restore branch before every high-risk release.
- Keep a scheduled encrypted logical backup outside the application runtime. Test restoring it into an isolated Neon branch at least quarterly.
- Recovery sequence: pause publishing writes, create a recovery branch/restore point, validate row counts and application health on the branch, then coordinate a controlled cutover. Do not run destructive schema commands on production.

## Monitoring

- Enable Vercel deployment and function-error alerts.
- Enable Neon compute/storage and connection alerts.
- Review audit logs, failed AI records, Cloudinary errors, and cron execution logs weekly.
- The Hobby Vercel cron runs daily at UTC midnight. Scheduled articles can therefore publish up to one day after their configured time; use an external scheduler or Vercel Pro for tighter timing.

## Security release gate

- Rotate any credential ever exposed in a terminal, chat, log, or commit; update Vercel and Neon immediately.
- Enforce unique, 32+ byte `AUTH_SECRET` and a separate long `CRON_SECRET`.
- Review `npm audit --omit=dev` before each release. Do not accept unresolved high/critical production dependency advisories without an explicit risk decision and upgrade plan.
- Rate limiting is process-local unless a shared provider is configured. Configure a durable shared rate-limit service before high-volume public launch.

## Administrator quick guide

1. Sign in at `/admin/login`.
2. Create media first, then create a draft and save/edit it in Articles.
3. Authors submit for review; editors request changes or approve; authorized publishers publish or schedule.
4. Use SEO Management for article metadata, Trending Intelligence for editorial overrides, Countries for country profiles, and Audit Logs for traceability.
5. AI output is advisory only: review facts, citations, and style before placing it in an article and sending it through the workflow.

## Current launch blockers

- Verify the latest Prisma migration is applied in the Vercel production log.
- Seed country profiles only through the controlled seed process.
- Resolve or explicitly accept the current high-severity dependency advisories before declaring launch complete.
- Complete authenticated role, Cloudinary, OpenAI, and scheduled-publishing tests using approved test accounts and non-production content.
