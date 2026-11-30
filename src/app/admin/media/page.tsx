import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { MediaUploader } from "@/components/media-uploader";
export const dynamic = "force-dynamic";
export default async function Media() { await requireAdmin(); const files = await prisma.media.findMany({ orderBy: { createdAt: "desc" }, take: 60 }); return <><h1 className="text-4xl font-black">Media library</h1><p className="mt-3 text-slate-600">Images are uploaded to Cloudinary; only metadata is stored in the CMS database.</p><MediaUploader /><div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">{files.map((file) => <figure className="overflow-hidden rounded bg-white shadow-sm" key={file.id}><img className="aspect-square w-full object-cover" src={file.url} alt={file.altText ?? ""} /><figcaption className="p-3 text-xs text-slate-500">{file.altText ?? file.storageKey}</figcaption></figure>)}</div></>; }
