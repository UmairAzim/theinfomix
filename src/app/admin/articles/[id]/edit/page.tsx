import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ArticleComposer } from "@/components/article-composer";
import { updateArticle } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditArticle({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const [article, categories] = await Promise.all([
    prisma.article.findUnique({ where: { id }, include: { translations: { where: { localeCode: "en" }, take: 1 }, categories: { take: 1 }, gallery: { include: { media: true }, orderBy: { displayOrder: "asc" }, take: 1 } } }),
    prisma.category.findMany({ include: { translations: { where: { localeCode: "en" }, take: 1 } }, orderBy: { sortOrder: "asc" } }),
  ]);
  if (!article) notFound();
  const translation = article.translations[0];
  return <ArticleComposer action={updateArticle} categories={categories.map((category) => ({ id: category.id, label: category.translations[0]?.name ?? category.slug }))} initial={{ id: article.id, title: translation?.title, slug: article.slug, excerpt: translation?.excerpt ?? "", body: translation?.body ?? "", categoryId: article.categories[0]?.categoryId, mediaId: article.gallery[0]?.mediaId, imageUrl: article.gallery[0]?.media.url }} />;
}
