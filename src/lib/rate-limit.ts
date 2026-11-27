const attempts = new Map<string, { count: number; reset: number }>();
export function allowRequest(key: string, limit = 10, windowMs = 60_000) { const now = Date.now(); const entry = attempts.get(key); if (!entry || entry.reset <= now) { attempts.set(key, { count: 1, reset: now + windowMs }); return true; } if (entry.count >= limit) return false; entry.count += 1; return true; }
