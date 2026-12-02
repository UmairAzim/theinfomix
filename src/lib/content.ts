import { ContentStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const locale = "en";
const publishedWhere: Prisma.ArticleWhereInput = { status: ContentStatus.PUBLISHED, publishedAt: { lte: new Date() } };
const include = { translations: { where: { localeCode: locale }, take: 1 }, authors: { include: { author: true }, orderBy: { displayOrder: "asc" as const } }, categories: { include: { category: { include: { translations: { where: { localeCode: locale }, take: 1 } } } } }, tags: { include: { tag: true } }, gallery: { include: { media: true }, orderBy: { displayOrder: "asc" as const } }, metrics: true } satisfies Prisma.ArticleInclude;
export type PublicArticle = Prisma.ArticleGetPayload<{ include: typeof include }>;
export const titleOf = (article: PublicArticle) => article.translations[0]?.title ?? "Untitled";
export const excerptOf = (article: PublicArticle) => article.translations[0]?.excerpt ?? "";
export const bodyOf = (article: PublicArticle) => article.translations[0]?.body ?? "";

async function safely<T>(query: () => Promise<T>, fallback: T): Promise<T> { try { return await query(); } catch { return fallback; } }
export async function latestArticles(take = 12, skip = 0) { return safely(() => prisma.article.findMany({ where: publishedWhere, include, orderBy: { publishedAt: "desc" }, take, skip }), [] as PublicArticle[]); }
export async function categoryArticles(slug: string, take = 12, skip = 0) { return safely(() => prisma.article.findMany({ where: { ...publishedWhere, categories: { some: { category: { slug } } } }, include, orderBy: { publishedAt: "desc" }, take, skip }), [] as PublicArticle[]); }
export async function trendingArticles(take = 6) { return safely(async () => { const articles = await prisma.article.findMany({ where: { ...publishedWhere, trendingExcluded: false }, include, take: 100 }); const now = Date.now(); return articles.map((article) => { const metric = article.metrics.reduce((total, item) => total + item.views + item.uniqueVisitors * 1.5 + item.likes * 3 + item.bookmarks * 4 + item.shares * 5 + item.readingSeconds / 90, 0); const ageHours = Math.max(1, (now - (article.publishedAt?.getTime() ?? now)) / 3_600_000); return { article, score: (article.trendingPinned ? 1_000_000 : 0) + metric / Math.pow(ageHours + 2, 0.55) }; }).sort((a, b) => b.score - a.score).slice(0, take).map(({ article }) => article); }, [] as PublicArticle[]); }
export async function articleByPath(category: string, slug: string) { return safely(() => prisma.article.findFirst({ where: { ...publishedWhere, slug, categories: { some: { category: { slug: category } } } }, include }), null as PublicArticle | null); }
export async function searchArticles(query: string, take = 12, skip = 0) {
  const q = query.trim(); if (!q) return [] as PublicArticle[];
  return safely(() => prisma.article.findMany({ where: { ...publishedWhere, OR: [{ translations: { some: { title: { contains: q, mode: "insensitive" } } } }, { translations: { some: { body: { contains: q, mode: "insensitive" } } } }, { tags: { some: { tag: { label: { contains: q, mode: "insensitive" } } } } }, { countries: { some: { country: { profiles: { some: { name: { contains: q, mode: "insensitive" } } } } } } }] }, include, orderBy: { publishedAt: "desc" }, take, skip }), [] as PublicArticle[]);
}
export async function categoryName(slug: string) { return safely(async () => { const row = await prisma.category.findUnique({ where: { slug }, include: { translations: { where: { localeCode: locale }, take: 1 } } }); return row?.translations[0]?.name ?? slug.replaceAll("-", " "); }, slug.replaceAll("-", " ")); }
