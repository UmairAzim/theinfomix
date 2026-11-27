import { SignJWT, jwtVerify } from "jose";
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET);
export type SessionClaims = { sub: string; roles: string[] };
export async function signSession(claims: SessionClaims) { return new SignJWT({ roles: claims.roles }).setProtectedHeader({ alg: "HS256" }).setSubject(claims.sub).setIssuedAt().setExpirationTime("7d").sign(secret()); }
export async function verifySession(token: string): Promise<SessionClaims | null> { try { const { payload } = await jwtVerify(token, secret()); return payload.sub ? { sub: payload.sub, roles: (payload.roles as string[]) ?? [] } : null; } catch { return null; } }
export function hasRole(session: SessionClaims | null, ...roles: string[]) { return !!session && roles.some((role) => session.roles.includes(role)); }
