import { ContentStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const locale = "en";
const publishedWhere: Prisma.ArticleWhereInput = { status: ContentStatus.PUBLISHED, publishedAt: { lte: new Date() } };
const include = { translations: { where: { localeCode: locale }, take: 1 }, authors: { include: { author: true }, orderBy: { displayOrder: "asc" as const } }, categories: { include: { category: { include: { translations: { where: { localeCode: locale }, take: 1 } } } } }, tags: { include: { tag: true } }, gallery: { include: { media: true }, orderBy: { displayOrder: "asc" as const } } } satisfies Prisma.ArticleInclude;
export type PublicArticle = Prisma.ArticleGetPayload<{ include: typeof include }>;
export const titleOf = (article: PublicArticle) => article.translations[0]?.title ?? "Untitled";
export const excerptOf = (article: PublicArticle) => article.translations[0]?.excerpt ?? "";
export const bodyOf = (article: PublicArticle) => article.translations[0]?.body ?? "";

async function safely<T>(query: () => Promise<T>, fallback: T): Promise<T> { try { return await query(); } catch { return fallback; } }
export async function latestArticles(take = 12, skip = 0) { return safely(() => prisma.article.findMany({ where: publishedWhere, include, orderBy: { publishedAt: "desc" }, take, skip }), [] as PublicArticle[]); }
export async function categoryArticles(slug: string, take = 12, skip = 0) { return safely(() => prisma.article.findMany({ where: { ...publishedWhere, categories: { some: { category: { slug } } } }, include, orderBy: { publishedAt: "desc" }, take, skip }), [] as PublicArticle[]); }
export async function trendingArticles(take = 6) { return safely(() => prisma.article.findMany({ where: publishedWhere, include, orderBy: { metrics: { _count: "desc" } }, take }), [] as PublicArticle[]); }
export async function articleByPath(category: string, slug: string) { return safely(() => prisma.article.findFirst({ where: { ...publishedWhere, slug, categories: { some: { category: { slug: category } } } }, include }), null as PublicArticle | null); }
export async function searchArticles(query: string, take = 12, skip = 0) {
  const q = query.trim(); if (!q) return [] as PublicArticle[];
  return safely(() => prisma.article.findMany({ where: { ...publishedWhere, OR: [{ translations: { some: { title: { contains: q, mode: "insensitive" } } } }, { translations: { some: { body: { contains: q, mode: "insensitive" } } } }, { tags: { some: { tag: { label: { contains: q, mode: "insensitive" } } } } }, { countries: { some: { country: { profiles: { some: { name: { contains: q, mode: "insensitive" } } } } } } }] }, include, orderBy: { publishedAt: "desc" }, take, skip }), [] as PublicArticle[]);
}
export async function categoryName(slug: string) { return safely(async () => { const row = await prisma.category.findUnique({ where: { slug }, include: { translations: { where: { localeCode: locale }, take: 1 } } }); return row?.translations[0]?.name ?? slug.replaceAll("-", " "); }, slug.replaceAll("-", " ")); }
