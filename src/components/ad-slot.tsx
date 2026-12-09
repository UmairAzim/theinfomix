import { prisma } from "@/lib/prisma";

export async function AdSlot({ placement }: { placement: string }) {
  const now = new Date();
  const ad = await prisma.advertisement.findFirst({ where: { placement, enabled: true, AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gte: now } }] }] }, orderBy: { updatedAt: "desc" } });
  if (!ad || (!ad.imageUrl && !ad.html)) return null;
  const content = ad.imageUrl ? <img src={ad.imageUrl} alt={ad.name} className="max-h-48 w-full object-contain" /> : <p className="text-sm text-slate-600">{ad.name}</p>;
  return <aside className="my-10 rounded border border-slate-200 bg-slate-50 p-4" aria-label="Advertisement"><p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">Advertisement</p>{ad.targetUrl ? <a href={ad.targetUrl} target="_blank" rel="sponsored noopener noreferrer">{content}</a> : content}</aside>;
}
