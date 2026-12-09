import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/article-card";
import { latestArticles } from "@/lib/content";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export default async function LocalizedHome({ params }: { params: Promise<{ locale: string }> }) { const { locale } = await params; const supported = await prisma.locale.findUnique({ where: { code: locale } }); if (!supported) notFound(); const articles = await latestArticles(12); return <main className="mx-auto max-w-7xl px-5 py-14"><p className="text-xs font-bold uppercase tracking-widest text-sky-700">{supported.name}</p><h1 className="mt-3 text-5xl font-black">TheInfoMix</h1><p className="mt-4 max-w-2xl text-slate-600">This locale URL is ready for translated editions. Content without a translation falls back to the default editorial language.</p><div className="mt-10 grid gap-8 md:grid-cols-3">{articles.map(article => <ArticleCard article={article} key={article.id} />)}</div></main>; }
