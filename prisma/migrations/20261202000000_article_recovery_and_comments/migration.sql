-- Adds recoverable article deletion and attribution for guest reader comments.
ALTER TABLE "Article"
  ADD COLUMN "deletedAt" TIMESTAMP(3),
  ADD COLUMN "deletedById" TEXT;

ALTER TABLE "Comment"
  ADD COLUMN "guestName" TEXT;

CREATE INDEX "Article_deletedAt_idx" ON "Article"("deletedAt");
