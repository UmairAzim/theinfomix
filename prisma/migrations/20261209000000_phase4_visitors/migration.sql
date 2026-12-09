CREATE TABLE "ArticleVisitor" (
  "id" TEXT NOT NULL,
  "articleId" TEXT NOT NULL,
  "visitorKey" TEXT NOT NULL,
  "bucketStart" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ArticleVisitor_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ArticleVisitor_articleId_visitorKey_bucketStart_key"
  ON "ArticleVisitor"("articleId", "visitorKey", "bucketStart");
CREATE INDEX "ArticleVisitor_bucketStart_idx" ON "ArticleVisitor"("bucketStart");
ALTER TABLE "ArticleVisitor"
  ADD CONSTRAINT "ArticleVisitor_articleId_fkey"
  FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;
