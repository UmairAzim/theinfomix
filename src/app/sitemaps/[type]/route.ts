import { ContentStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
const esc = (value: string) => value.replace(/[<>&'\"]/g, char => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[char] ?? char);
const urlset = (urls: { loc: string; lastmod?: Date }[]) => `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url => `<url><loc>${esc(url.loc)}</loc>${url.lastmod ? `<lastmod>${url.lastmod.toISOString()}</lastmod>` : ""}</url>`).join("")}</urlset>`;
export async function GET(_: Request, { params }: { params: Promise<{ type: string }> }) { const { type } = await params; const root = process.env.APP_URL ?? "https://theinfomix.com"; let urls: { loc: string; lastmod?: Date }[] = [];
  if (type === "pages") urls = ["", "/latest", "/travel", "/technology", "/business", "/lifestyle", "/country-guides", "/blogs", "/about", "/contact"].map(path => ({ loc: `${root}${path}` }));
  if (type === "articles") { const records = await prisma.article.findMany({ where: { status: ContentStatus.PUBLISHED, publishedAt: { lte: new Date() } }, select: { slug: true, updatedAt: true, categories: { select: { category: { select: { slug: true } } }, take: 1 } } }); urls = records.flatMap(article => article.categories.map(category => ({ loc: `${root}/category/${category.category.slug}/${article.slug}`, lastmod: article.updatedAt }))); }
  if (type === "categories") { const records = await prisma.category.findMany({ select: { slug: true } }); urls = records.map(record => ({ loc: `${root}/category/${record.slug}` })); }
  if (type === "countries") { const records = await prisma.country.findMany({ where: { profiles: { some: { localeCode: "en" } } }, select: { slug: true, profiles: { select: { updatedAt: true }, take: 1 } } }); urls = records.map(record => ({ loc: `${root}/country-guides/${record.slug}`, lastmod: record.profiles[0]?.updatedAt })); }
  if (type === "authors") { const records = await prisma.authorProfile.findMany({ select: { slug: true } }); urls = records.map(record => ({ loc: `${root}/authors/${record.slug}` })); }
  if (!urls.length && !["pages", "articles", "categories", "countries", "authors"].includes(type)) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(urlset(urls), { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
