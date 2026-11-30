import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { allowRequest } from "@/lib/rate-limit";

const inputSchema = z.object({ topic: z.string().min(5).max(300), audience: z.string().max(120).optional(), tone: z.string().max(80).optional() });
export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!allowRequest(`ai-draft:${session.sub}`, 8, 60 * 60_000)) return NextResponse.json({ error: "AI draft limit reached. Try again later." }, { status: 429 });
  const parsed = inputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Provide a topic between 5 and 300 characters." }, { status: 400 });
  const key = process.env.OPENAI_API_KEY;
  if (!key) return NextResponse.json({ error: "OPENAI_API_KEY is not configured." }, { status: 503 });
  const record = await prisma.aiContentRecord.create({ data: { requestedById: session.sub, purpose: "ARTICLE_DRAFT", model: process.env.OPENAI_CONTENT_MODEL ?? "gpt-6.2-astra", input: parsed.data } });
  const prompt = `Create a factual editorial article draft about: ${parsed.data.topic}. Audience: ${parsed.data.audience || "international general readers"}. Tone: ${parsed.data.tone || "clear, neutral, professional"}. Return strict JSON with title, excerpt, and html. html may use only p, h2, h3, strong, em, ul, ol, li, blockquote, a, hr, table, thead, tbody, tr, th, td. Do not invent sources, quotes, statistics, or current events; mark claims that need verification as [Verify].`;
  const response = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: process.env.OPENAI_CONTENT_MODEL ?? "gpt-6.2-astra", input: [{ role: "developer", content: "You are an editorial drafting assistant. Return only valid JSON." }, { role: "user", content: prompt }], reasoning: { effort: "low" } }) });
  if (!response.ok) { await prisma.aiContentRecord.update({ where: { id: record.id }, data: { status: "FAILED", completedAt: new Date() } }); return NextResponse.json({ error: "The AI service could not create a draft." }, { status: 502 }); }
  const data = await response.json() as { output_text?: string };
  try {
    const draft = JSON.parse(data.output_text ?? "") as { title: string; excerpt: string; html: string };
    if (!draft.title || !draft.html) throw new Error("Invalid AI response");
    await prisma.aiContentRecord.update({ where: { id: record.id }, data: { status: "COMPLETED", output: draft, completedAt: new Date() } });
    await prisma.auditLog.create({ data: { actorId: session.sub, action: "AI_ARTICLE_DRAFT_CREATED", entityType: "AiContentRecord", entityId: record.id } });
    return NextResponse.json({ draft });
  } catch { await prisma.aiContentRecord.update({ where: { id: record.id }, data: { status: "FAILED", completedAt: new Date() } }); return NextResponse.json({ error: "The AI returned an invalid draft." }, { status: 502 }); }
}
