-- CMS management extensions: taxonomy metadata, author profiles, media metadata,
-- reader engagement and site-wide settings. This migration is additive and safe
-- for existing published content.

ALTER TABLE "AuthorProfile"
  ADD COLUMN "designation" TEXT,
  ADD COLUMN "profileImageUrl" TEXT,
  ADD COLUMN "socialLinks" JSONB;

ALTER TABLE "Category"
  ADD COLUMN "description" TEXT,
  ADD COLUMN "imageUrl" TEXT,
  ADD COLUMN "seoTitle" TEXT,
  ADD COLUMN "seoDescription" TEXT;

ALTER TABLE "Media"
  ADD COLUMN "title" TEXT,
  ADD COLUMN "caption" TEXT,
  ADD COLUMN "description" TEXT;

CREATE TABLE "ArticleLike" (
  "id" TEXT NOT NULL,
  "articleId" TEXT NOT NULL,
  "visitorKey" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ArticleLike_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ArticleBookmark" (
  "id" TEXT NOT NULL,
  "articleId" TEXT NOT NULL,
  "visitorKey" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ArticleBookmark_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "WebsiteSetting" (
  "id" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "value" JSONB NOT NULL,
  "updatedById" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "WebsiteSetting_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ArticleLike_articleId_visitorKey_key" ON "ArticleLike"("articleId", "visitorKey");
CREATE INDEX "ArticleLike_articleId_createdAt_idx" ON "ArticleLike"("articleId", "createdAt");
CREATE UNIQUE INDEX "ArticleBookmark_articleId_visitorKey_key" ON "ArticleBookmark"("articleId", "visitorKey");
CREATE INDEX "ArticleBookmark_articleId_createdAt_idx" ON "ArticleBookmark"("articleId", "createdAt");
CREATE UNIQUE INDEX "WebsiteSetting_key_key" ON "WebsiteSetting"("key");

ALTER TABLE "ArticleLike" ADD CONSTRAINT "ArticleLike_articleId_fkey"
  FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ArticleBookmark" ADD CONSTRAINT "ArticleBookmark_articleId_fkey"
  FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;
