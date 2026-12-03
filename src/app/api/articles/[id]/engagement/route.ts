import { randomUUID } from "crypto";
import { cookies } from "next/headers";
import { ContentStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { allowRequest } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const payload = await request.json().catch(() => null); const kind = payload?.kind;
  if (kind !== "like" && kind !== "bookmark" && kind !== "share") return NextResponse.json({ error: "Invalid interaction" }, { status: 400 });
  const store = await cookies(); let visitor = store.get("theinfomix_visitor")?.value; const response = NextResponse.json({ ok: true });
  if (!visitor) { visitor = randomUUID(); response.cookies.set("theinfomix_visitor", visitor, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 365, path: "/" }); }
  if (!allowRequest(`engagement:${visitor}`, 30, 60_000)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const article = await prisma.article.findFirst({ where: { id, status: ContentStatus.PUBLISHED, publishedAt: { lte: new Date() }, deletedAt: null } }); if (!article) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const key = { articleId_visitorKey: { articleId: id, visitorKey: visitor } }; const bucketStart = new Date(); bucketStart.setUTCHours(0, 0, 0, 0); if (kind === "share") { await prisma.articleMetric.upsert({ where:{articleId_bucketStart:{articleId:id,bucketStart}},create:{articleId:id,bucketStart,shares:1},update:{shares:{increment:1}}}); return response; }
  if (kind === "like") { const existing = await prisma.articleLike.findUnique({ where: key }); if (existing) await prisma.articleLike.delete({ where: key }); else await prisma.articleLike.create({ data: { articleId: id, visitorKey: visitor } }); await prisma.articleMetric.upsert({ where: { articleId_bucketStart: { articleId: id, bucketStart } }, create: { articleId: id, bucketStart, likes: existing ? 0 : 1 }, update: { likes: { increment: existing ? -1 : 1 } } }); const count = await prisma.articleLike.count({ where: { articleId: id } }); return NextResponse.json({ active: !existing, count }); }
  const existing = await prisma.articleBookmark.findUnique({ where: key }); if (existing) await prisma.articleBookmark.delete({ where: key }); else await prisma.articleBookmark.create({ data: { articleId: id, visitorKey: visitor } }); await prisma.articleMetric.upsert({ where: { articleId_bucketStart: { articleId: id, bucketStart } }, create: { articleId: id, bucketStart, bookmarks: existing ? 0 : 1 }, update: { bookmarks: { increment: existing ? -1 : 1 } } }); return NextResponse.json({ active: !existing, count: 0 });
}
