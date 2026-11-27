import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { allowRequest } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validation";
export async function POST(request: Request) { const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown"; if (!allowRequest(`contact:${ip}`, 5, 60_000)) return NextResponse.json({ error: "Too many requests" }, { status: 429 }); const parsed = contactSchema.safeParse(await request.json().catch(() => null)); if (!parsed.success) return NextResponse.json({ error: "Invalid contact submission" }, { status: 400 }); try { await prisma.auditLog.create({ data: { action: "CONTACT_SUBMISSION", entityType: "Contact", metadata: { name: parsed.data.name, email: parsed.data.email, message: parsed.data.message } } }); } catch { return NextResponse.json({ error: "Service temporarily unavailable" }, { status: 503 }); } return NextResponse.json({ ok: true }, { status: 201 }); }
