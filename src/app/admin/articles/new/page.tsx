import { prisma } from "@/lib/prisma";
import { ArticleComposer } from "@/components/article-composer";
import { createArticle } from "../actions";
export const dynamic = "force-dynamic";
export default async function NewArticle() { const categories = await prisma.category.findMany({ include: { translations: { where: { localeCode: "en" }, take: 1 } }, orderBy: { sortOrder: "asc" } }); return <ArticleComposer action={createArticle} categories={categories.map((category) => ({ id: category.id, label: category.translations[0]?.name ?? category.slug }))} />; }
