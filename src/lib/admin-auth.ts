import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { signSession, verifySession, type SessionClaims } from "@/lib/auth";

export const ADMIN_ROLES = ["SUPER_ADMIN", "ADMINISTRATOR", "EDITOR_IN_CHIEF", "EDITOR", "SEO_MANAGER", "JOURNALIST", "AUTHOR", "CONTRIBUTOR"] as const;
const normalized = (value: string) => value.toUpperCase().replace(/[\s-]+/g, "_");
export const can = (session: SessionClaims | null, allowed: readonly string[]) => !!session && session.roles.some((role) => allowed.includes(normalized(role)));
export async function signInAdmin(email: string, password: string) { const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() }, include: { roles: { include: { role: true } } } }); if (!user?.passwordHash || user.status !== "ACTIVE" || !(await bcrypt.compare(password, user.passwordHash))) return null; const roles = user.roles.map(({ role }) => normalized(role.key)); if (!can({ sub: user.id, roles }, ADMIN_ROLES)) return null; return { user, token: await signSession({ sub: user.id, roles }) }; }
export async function getAdminSession() { const token = (await cookies()).get("theinfomix_session")?.value; return token ? verifySession(token) : null; }
export async function requireAdmin(allowed = ADMIN_ROLES as readonly string[]) { const session = await getAdminSession(); if (!can(session, allowed)) redirect("/admin/login"); return session!; }
