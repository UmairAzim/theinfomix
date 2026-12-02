ALTER TABLE "Country" ADD COLUMN "slug" TEXT;
UPDATE "Country" SET "slug" = lower(regexp_replace("iso3", '[^a-zA-Z0-9]+', '-', 'g')) WHERE "slug" IS NULL;
ALTER TABLE "Country" ALTER COLUMN "slug" SET NOT NULL;
ALTER TABLE "Country" ADD CONSTRAINT "Country_slug_key" UNIQUE ("slug");
ALTER TABLE "Country" ADD COLUMN "flagUrl" TEXT;

ALTER TABLE "CountryProfile" ADD COLUMN "seoTitle" TEXT;
ALTER TABLE "CountryProfile" ADD COLUMN "seoDescription" TEXT;
ALTER TABLE "CountryProfile" ADD COLUMN "sourceUrl" TEXT;
ALTER TABLE "CountryProfile" ADD COLUMN "verifiedAt" TIMESTAMP(3);
ALTER TABLE "CountryProfile" ADD COLUMN "disclaimer" TEXT;

ALTER TABLE "Article" ADD COLUMN "trendingPinned" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Article" ADD COLUMN "trendingExcluded" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "ArticleMetric" ADD COLUMN "uniqueVisitors" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "ArticleMetric" ADD COLUMN "readingSeconds" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "ArticleMetric" ADD COLUMN "shares" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "ArticleMetric" ADD COLUMN "likes" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "ArticleMetric" ADD COLUMN "bookmarks" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "SeoMetadata" ADD COLUMN "seoTitle" TEXT;
ALTER TABLE "SeoMetadata" ADD COLUMN "metaDescription" TEXT;
ALTER TABLE "SeoMetadata" ADD COLUMN "focusKeyword" TEXT;
ALTER TABLE "SeoMetadata" ADD COLUMN "secondaryKeywords" JSONB;
ALTER TABLE "SeoMetadata" ADD COLUMN "canonicalUrl" TEXT;
ALTER TABLE "SeoMetadata" ADD COLUMN "ogTitle" TEXT;
ALTER TABLE "SeoMetadata" ADD COLUMN "ogDescription" TEXT;
ALTER TABLE "SeoMetadata" ADD COLUMN "socialImageUrl" TEXT;

CREATE TABLE "Advertisement" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "placement" TEXT NOT NULL,
  "html" TEXT,
  "imageUrl" TEXT,
  "targetUrl" TEXT,
  "enabled" BOOLEAN NOT NULL DEFAULT false,
  "startsAt" TIMESTAMP(3),
  "endsAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Advertisement_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Advertisement_placement_enabled_startsAt_endsAt_idx" ON "Advertisement"("placement", "enabled", "startsAt", "endsAt");
