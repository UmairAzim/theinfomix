import { NextResponse } from "next/server";
import { ContentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  const secret = process.env.CRON_SECRET;
  if (!secret || auth !== `Bearer ${secret}`) return new NextResponse("Unauthorized", { status: 401 });
  const now = new Date();
  const due = await prisma.article.findMany({ where: { status: ContentStatus.SCHEDULED, scheduledFor: { lte: now }, deletedAt: null }, select: { id: true } });
  if (due.length) await prisma.$transaction(due.flatMap((article) => [prisma.article.update({ where: { id: article.id }, data: { status: ContentStatus.PUBLISHED, publishedAt: now, scheduledFor: null } }), prisma.workflowAction.create({ data: { articleId: article.id, actorId: "system", fromStatus: ContentStatus.SCHEDULED, toStatus: ContentStatus.PUBLISHED, note: "Published by scheduled publishing job" } }), prisma.auditLog.create({ data: { action: "ARTICLE_PUBLISHED_SCHEDULED", entityType: "Article", entityId: article.id } })]));
  return NextResponse.json({ published: due.length });
}
