import { NextResponse } from "next/server";
import { allowRequest } from "@/lib/rate-limit";
import { signInAdmin } from "@/lib/admin-auth";
import { credentialsSchema } from "@/lib/validation";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (!allowRequest(`admin-login:${ip}`, 5, 15 * 60_000)) return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
  const input = credentialsSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
  const result = await signInAdmin(input.data.email, input.data.password);
  if (!result) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  await prisma.auditLog.create({ data: { actorId: result.user.id, action: "LOGIN_SUCCESS", entityType: "Session", entityId: result.user.id, metadata: { ip } } }).catch(() => undefined);
  const response = NextResponse.json({ ok: true });
  response.cookies.set("theinfomix_session", result.token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return response;
}
