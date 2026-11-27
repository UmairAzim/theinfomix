# TheInfoMix

Independent Next.js editorial platform foundation for TheInfoMix.com.

## Architecture

`src/app` contains the public App Router website and route handlers. `src/lib` holds server-only foundations for Prisma, signed sessions, validation, and rate limiting. `prisma/schema.prisma` is the normalized PostgreSQL model; `prisma/migrations` is the committed migration history.

The schema covers users, RBAC, sessions, editorial profiles, articles/translations/revisions/workflow, taxonomy, media/gallery, comments, country profiles, metrics, SEO, AI records, and audit logs.

## Local setup

1. Copy `.env.example` to `.env` and populate a Neon development branch's pooled `DATABASE_URL` and direct `DATABASE_URL_UNPOOLED`.
2. Run `npm install` and `npm run prisma:generate`.
3. Run `npm run prisma:deploy` to apply committed migrations (or `npm run prisma:migrate -- --name descriptive_change` for a new local migration).
4. Run `npm run dev`.

Never use `prisma db push` for shared or production environments. Deploy migrations with `prisma migrate deploy`, using a direct Neon connection. Runtime traffic uses the pooled URL.

## Deployment

Create three Neon branches/databases for development, Vercel preview, and production. Add the matching environment variables to each Vercel environment. Import the GitHub repository into Vercel, set the production branch to `main`, and configure a deployment command that runs `npx prisma migrate deploy && next build` only where the direct production database URL is intentionally available.

Cloudinary credentials and OpenAI credentials are server-only variables. Do not prefix them with `NEXT_PUBLIC_`.

## Branching

`main` is production, `develop` is integration, and `feature/*` branches hold individual changes. Use pull requests from feature branches into `develop`, then release `develop` to `main`.

## Phase 1 constraints

External resource creation (GitHub repository, Neon project, Cloudinary account/configuration, and Vercel project) requires an authenticated account connection. This project intentionally contains no credentials or live infrastructure identifiers.
