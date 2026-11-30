"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Props = { action: (formData: FormData) => Promise<{ redirectTo: string }>; categories: { id: string; label: string }[]; initial?: { id?: string; title?: string; slug?: string; excerpt?: string; body?: string; categoryId?: string; mediaId?: string; imageUrl?: string } };

export function ArticleComposer({ action, categories, initial = {} }: Props) {
  const router = useRouter();
  const editor = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLTextAreaElement>(null);
  const [image, setImage] = useState(initial.imageUrl ?? "");
  const [mediaId, setMediaId] = useState(initial.mediaId ?? "");
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const sync = () => { if (editor.current && body.current) body.current.value = editor.current.innerHTML; };
  const command = (name: string, value?: string) => { editor.current?.focus(); document.execCommand(name, false, value); sync(); };
  const upload = async (file?: File) => { if (!file) return; setUploading(true); const data = new FormData(); data.set("file", file); data.set("altText", file.name.replace(/\.[^.]+$/, "")); const response = await fetch("/api/admin/media", { method: "POST", body: data }); const result = await response.json(); setUploading(false); if (!response.ok) return alert(result.error || "Upload failed."); setImage(result.media.url); setMediaId(result.media.id); editor.current?.focus(); document.execCommand("insertHTML", false, `<figure><img src="${result.media.url}" alt="${result.media.altText || ""}"><figcaption>Image caption</figcaption></figure>`); sync(); };
  const aiDraft = async () => { const topic = window.prompt("What should the article cover?"); if (!topic) return; setGenerating(true); const response = await fetch("/api/admin/ai-draft", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic }) }); const result = await response.json(); setGenerating(false); if (!response.ok) return alert(result.error || "AI draft generation failed."); const form = editor.current?.closest("form"); const title = form?.querySelector<HTMLInputElement>("[name=title]"); const excerpt = form?.querySelector<HTMLTextAreaElement>("[name=excerpt]"); if (title) title.value = result.draft.title; if (excerpt) excerpt.value = result.draft.excerpt || ""; if (editor.current) editor.current.innerHTML = result.draft.html; sync(); };
  const save = async (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); sync(); setSaving(true); setSaveError(""); try { const result = await action(new FormData(event.currentTarget)); router.push(result.redirectTo); router.refresh(); } catch { setSaveError("The article could not be saved. Check required fields, your session, and media settings, then try again."); setSaving(false); } };
  return <form className="mt-8 max-w-5xl space-y-5 rounded-lg bg-white p-6 shadow-sm" onSubmit={save}>
    {initial.id && <input type="hidden" name="articleId" value={initial.id} />}
    <div className="flex flex-wrap justify-between gap-3"><h1 className="text-4xl font-black">{initial.id ? "Edit article" : "New article"}</h1><button type="button" onClick={aiDraft} disabled={generating} className="rounded bg-sky-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{generating ? "Creating draft…" : "Create with AI"}</button></div>
    <input className="w-full rounded border p-3 text-xl font-bold" name="title" defaultValue={initial.title} required placeholder="Headline" />
    <div className="grid gap-4 md:grid-cols-2"><input className="rounded border p-3" name="slug" defaultValue={initial.slug} required={!!initial.id} placeholder="Optional URL slug" /><select className="rounded border p-3" name="categoryId" defaultValue={initial.categoryId ?? ""}><option value="">Choose a category</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.label}</option>)}</select></div>
    <textarea className="w-full rounded border p-3" name="excerpt" rows={3} defaultValue={initial.excerpt} placeholder="Standfirst / excerpt" />
    <input type="hidden" name="featuredMediaId" value={mediaId} />
    <section className="rounded border p-4"><div className="flex flex-wrap gap-2 border-b pb-3"><button type="button" onClick={() => command("formatBlock", "h2")} className="rounded border px-3 py-1">H2</button><button type="button" onClick={() => command("formatBlock", "h3")} className="rounded border px-3 py-1">H3</button><button type="button" onClick={() => command("bold")} className="rounded border px-3 py-1 font-bold">B</button><button type="button" onClick={() => command("italic")} className="rounded border px-3 py-1 italic">I</button><button type="button" onClick={() => command("underline")} className="rounded border px-3 py-1 underline">U</button><button type="button" onClick={() => command("insertUnorderedList")} className="rounded border px-3 py-1">• List</button><button type="button" onClick={() => command("insertOrderedList")} className="rounded border px-3 py-1">1. List</button><button type="button" onClick={() => command("formatBlock", "blockquote")} className="rounded border px-3 py-1">Quote</button><button type="button" onClick={() => { const url = window.prompt("Link URL"); if (url) command("createLink", url); }} className="rounded border px-3 py-1">Link</button><button type="button" onClick={() => command("insertHorizontalRule")} className="rounded border px-3 py-1">Rule</button><button type="button" onClick={() => command("undo")} className="rounded border px-3 py-1">Undo</button><button type="button" onClick={() => command("redo")} className="rounded border px-3 py-1">Redo</button><label className="cursor-pointer rounded border px-3 py-1">{uploading ? "Uploading…" : "Image"}<input className="hidden" type="file" accept="image/*" disabled={uploading} onChange={(event) => upload(event.target.files?.[0])} /></label></div><div ref={editor} contentEditable suppressContentEditableWarning onInput={sync} className="min-h-80 p-4 text-lg leading-8 outline-none" dangerouslySetInnerHTML={{ __html: initial.body || "<p>Start writing your article…</p>" }} /></section>
    <textarea ref={body} className="hidden" name="body" defaultValue={initial.body} required />
    {image && <div className="flex items-center gap-3"><img src={image} alt="Featured preview" className="h-20 w-28 rounded object-cover" /><span className="text-sm text-slate-600">Featured image selected</span></div>}
    <p className="text-sm text-slate-500">The toolbar supports formatted text, lists, quotes, links, separators, undo/redo and Cloudinary image insertion. AI drafts are saved only when you save this article.</p>
    {saveError && <p className="text-sm font-medium text-red-700">{saveError}</p>}<button disabled={saving} className="rounded bg-slate-950 px-5 py-3 font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : "Save draft"}</button>
  </form>;
}
