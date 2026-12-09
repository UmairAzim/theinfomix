import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { cookies } from "next/headers";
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
  const store = await cookies(); let visitorKey = store.get("theinfomix_visitor")?.value; const response = new NextResponse(null, { status: 204 });
  if (!visitorKey) { visitorKey = randomUUID(); response.cookies.set("theinfomix_visitor", visitorKey, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 365, path: "/" }); }
  if (readingSeconds) {
    await prisma.articleMetric.upsert({ where: { articleId_bucketStart: { articleId, bucketStart } }, create: { articleId, bucketStart, readingSeconds }, update: { readingSeconds: { increment: readingSeconds } } });
  } else {
    const created = await prisma.articleVisitor.create({ data: { articleId, visitorKey, bucketStart } }).then(() => true).catch(() => false);
    await prisma.articleMetric.upsert({ where: { articleId_bucketStart: { articleId, bucketStart } }, create: { articleId, bucketStart, views: 1, uniqueVisitors: created ? 1 : 0 }, update: { views: { increment: 1 }, ...(created ? { uniqueVisitors: { increment: 1 } } : {}) } });
  }
  return response;
}
