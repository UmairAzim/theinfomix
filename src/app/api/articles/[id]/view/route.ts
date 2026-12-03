import { NextResponse } from "next/server";
import { ContentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { allowRequest } from "@/lib/rate-limit";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (!allowRequest(`article-view:${ip}`, 120, 60_000)) return new NextResponse(null, { status: 204 });
  const articleId = (await params).id; const payload = await request.json().catch(() => ({})); const readingSeconds = Math.min(3600, Math.max(0, Number(payload?.readingSeconds) || 0));
  const article = await prisma.article.findFirst({ where: { id: articleId, status: ContentStatus.PUBLISHED, publishedAt: { lte: new Date() } }, select: { id: true } });
  if (!article) return new NextResponse(null, { status: 404 });
  const bucketStart = new Date(); bucketStart.setUTCHours(0, 0, 0, 0);
  await prisma.articleMetric.upsert({ where: { articleId_bucketStart: { articleId, bucketStart } }, create: { articleId, bucketStart, views: readingSeconds ? 0 : 1, readingSeconds }, update: readingSeconds ? { readingSeconds: { increment: readingSeconds } } : { views: { increment: 1 } } });
  return new NextResponse(null, { status: 204 });
}
