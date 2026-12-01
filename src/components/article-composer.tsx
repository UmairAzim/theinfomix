"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { sanitizeArticleHtml } from "@/lib/article-content";

type Props = { action: (formData: FormData) => Promise<{ redirectTo: string }>; categories: { id: string; label: string }[]; initial?: { id?: string; title?: string; slug?: string; excerpt?: string; body?: string; categoryId?: string; mediaId?: string; imageUrl?: string } };

export function ArticleComposer({ action, categories, initial = {} }: Props) {
  const router = useRouter();
  const editor = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const recoveryKey = `theinfomix:article-recovery:${initial.id ?? "new"}`;
  const [image, setImage] = useState(initial.imageUrl ?? "");
  const [mediaId, setMediaId] = useState(initial.mediaId ?? "");
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [previewHtml, setPreviewHtml] = useState(initial.body || "<p>Start writing your article…</p>");
  const [hasRecovery, setHasRecovery] = useState(false);
  const [lastSaved, setLastSaved] = useState("");

  useEffect(() => { if (editor.current) editor.current.innerHTML = initial.body || "<p>Start writing your article…</p>"; }, [initial.body]);
  useEffect(() => { setHasRecovery(Boolean(window.localStorage.getItem(recoveryKey))); }, [recoveryKey]);
  const autosave = () => {
    const form = formRef.current;
    if (!form || !editor.current) return;
    const values = new FormData(form);
    window.localStorage.setItem(recoveryKey, JSON.stringify({ title: values.get("title") || "", slug: values.get("slug") || "", excerpt: values.get("excerpt") || "", categoryId: values.get("categoryId") || "", body: editor.current.innerHTML, savedAt: new Date().toISOString() }));
    setLastSaved("Saved locally");
  };
  const restoreRecovery = () => {
    const saved = window.localStorage.getItem(recoveryKey); if (!saved || !formRef.current) return;
    try { const draft = JSON.parse(saved) as Record<string, string>; (["title", "slug", "excerpt", "categoryId"] as const).forEach((name) => { const field = formRef.current?.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null; if (field && draft[name]) field.value = draft[name]; }); if (editor.current && draft.body) { editor.current.innerHTML = draft.body; sync(); } setHasRecovery(false); }
    catch { window.localStorage.removeItem(recoveryKey); setHasRecovery(false); }
  };
  const discardRecovery = () => { window.localStorage.removeItem(recoveryKey); setHasRecovery(false); };
  const sync = () => { if (editor.current && body.current) { body.current.value = editor.current.innerHTML; setPreviewHtml(editor.current.innerHTML); autosave(); } };
  const command = (name: string, value?: string) => { editor.current?.focus(); document.execCommand(name, false, value); sync(); };
  const preserveSelection = (event: React.MouseEvent<HTMLButtonElement>) => event.preventDefault();
  const selectedFigure = () => {
    const node = window.getSelection()?.anchorNode;
    const element = node instanceof Element ? node : node?.parentElement;
    return element?.closest("figure") ?? null;
  };
  const selectedTableCell = () => {
    const node = window.getSelection()?.anchorNode;
    const element = node instanceof Element ? node : node?.parentElement;
    return element?.closest("td, th") as HTMLTableCellElement | null;
  };
  const selectedTable = () => selectedTableCell()?.closest("table") as HTMLTableElement | null;
  const requireTable = () => {
    const table = selectedTable();
    if (!table) alert("Place the cursor in a table cell first.");
    return table;
  };
  const addTableRow = () => {
    const table = requireTable(); if (!table) return;
    const columns = table.rows[0]?.cells.length || 1; const row = table.insertRow(-1);
    for (let index = 0; index < columns; index += 1) row.insertCell().textContent = "New cell";
    sync();
  };
  const deleteTableRow = () => { const cell = selectedTableCell(); const table = requireTable(); const row = cell?.parentElement as HTMLTableRowElement | null; if (!cell || !table || !row) return; if (table.rows.length === 1) return alert("A table needs at least one row. Use Remove table instead."); table.deleteRow(row.rowIndex); sync(); };
  const addTableColumn = () => { const table = requireTable(); if (!table) return; Array.from(table.rows).forEach((row) => { const cell = row.insertCell(-1); cell.textContent = row.parentElement?.tagName === "THEAD" ? "Heading" : "New cell"; }); sync(); };
  const deleteTableColumn = () => { const cell = selectedTableCell(); const table = requireTable(); if (!cell || !table) return; const column = cell.cellIndex; if ((table.rows[0]?.cells.length ?? 0) === 1) return alert("A table needs at least one column. Use Remove table instead."); Array.from(table.rows).forEach((row) => row.deleteCell(column)); sync(); };
  const toggleHeaderRow = () => {
    const table = requireTable(); if (!table || !table.rows[0]) return;
    const firstRow = table.rows[0]; const shouldBeHeader = !table.tHead;
    if (shouldBeHeader) { const thead = table.createTHead(); thead.appendChild(firstRow); Array.from(firstRow.cells).forEach((cell) => { if (cell.tagName === "TD") { const th = document.createElement("th"); th.innerHTML = cell.innerHTML; cell.replaceWith(th); } }); }
    else { const tbody = table.tBodies[0] || table.createTBody(); tbody.insertBefore(firstRow, tbody.firstChild); Array.from(firstRow.cells).forEach((cell) => { if (cell.tagName === "TH") { const td = document.createElement("td"); td.innerHTML = cell.innerHTML; cell.replaceWith(td); } }); if (table.tHead?.rows.length === 0) table.deleteTHead(); }
    sync();
  };
  const removeTable = () => { const table = requireTable(); if (!table) return; table.remove(); sync(); };
  const addLink = (internal = false) => {
    const url = window.prompt(internal ? "Internal article path (for example /category/world/article-slug)" : "External link URL (https://…)");
    if (!url) return;
    if (internal && !url.startsWith("/")) return alert("Internal links must start with /.");
    if (!internal && !/^https?:\/\//i.test(url)) return alert("External links must start with http:// or https://.");
    command("createLink", url);
  };
  const addVideo = () => {
    const url = window.prompt("YouTube or Vimeo video URL");
    if (!url) return;
    try {
      const parsed = new URL(url);
      let embed = "";
      if (parsed.hostname.includes("youtube.com")) { const id = parsed.searchParams.get("v") || parsed.pathname.split("/").filter(Boolean).pop(); if (id) embed = `https://www.youtube-nocookie.com/embed/${id}`; }
      if (parsed.hostname === "youtu.be") { const id = parsed.pathname.slice(1); if (id) embed = `https://www.youtube-nocookie.com/embed/${id}`; }
      if (parsed.hostname.includes("vimeo.com")) { const id = parsed.pathname.split("/").filter(Boolean).pop(); if (id) embed = `https://player.vimeo.com/video/${id}`; }
      if (!embed) return alert("Use a valid YouTube or Vimeo URL.");
      command("insertHTML", `<figure class="video"><iframe src="${embed}" title="Embedded video" loading="lazy" allowfullscreen></iframe><figcaption>Video caption</figcaption></figure>`);
    } catch { alert("Use a valid YouTube or Vimeo URL."); }
  };
  const upload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    const data = new FormData(); data.set("file", file); data.set("altText", file.name.replace(/\.[^.]+$/, ""));
    const response = await fetch("/api/admin/media", { method: "POST", body: data });
    const result = await response.json(); setUploading(false);
    if (!response.ok) return alert(result.error || "Upload failed.");
    setImage(result.media.url); setMediaId(result.media.id);
    command("insertHTML", `<figure data-align="wide"><img src="${result.media.url}" alt="${result.media.altText || ""}"><figcaption>Write an image caption</figcaption></figure>`);
  };
  const aiDraft = async () => {
    const topic = window.prompt("What should the article cover?"); if (!topic) return;
    setGenerating(true);
    const response = await fetch("/api/admin/ai-draft", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic }) });
    const result = await response.json(); setGenerating(false);
    if (!response.ok) return alert(result.error || "AI draft generation failed.");
    const form = editor.current?.closest("form"); const title = form?.querySelector<HTMLInputElement>("[name=title]"); const excerpt = form?.querySelector<HTMLTextAreaElement>("[name=excerpt]");
    if (title) title.value = result.draft.title; if (excerpt) excerpt.value = result.draft.excerpt || "";
    if (editor.current) editor.current.innerHTML = result.draft.html; sync();
  };
  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); sync(); setSaving(true); setSaveError("");
    try { const result = await action(new FormData(event.currentTarget)); window.localStorage.removeItem(recoveryKey); router.push(result.redirectTo); router.refresh(); }
    catch { setSaveError("The article could not be saved. Check required fields, your session, and media settings, then try again."); setSaving(false); }
  };
  const tools: [string, () => void, string][] = [
    ["H2", () => command("formatBlock", "<h2>"), ""], ["H3", () => command("formatBlock", "<h3>"), ""],
    ["Bold", () => command("bold"), "font-bold"], ["Italic", () => command("italic"), "italic"], ["Underline", () => command("underline"), "underline"],
    ["Bullets", () => command("insertUnorderedList"), ""], ["Numbered", () => command("insertOrderedList"), ""], ["Quote", () => command("formatBlock", "<blockquote>"), ""],
    ["Unquote", () => command("formatBlock", "<p>"), ""], ["Left", () => command("justifyLeft"), ""], ["Center", () => command("justifyCenter"), ""], ["Right", () => command("justifyRight"), ""], ["Justify", () => command("justifyFull"), ""],
    ["External link", () => addLink(), ""], ["Internal link", () => addLink(true), ""], ["Rule", () => command("insertHorizontalRule"), ""],
    ["Table", () => command("insertHTML", "<table><thead><tr><th>Heading 1</th><th>Heading 2</th><th>Heading 3</th></tr></thead><tbody><tr><td>Cell</td><td>Cell</td><td>Cell</td></tr><tr><td>Cell</td><td>Cell</td><td>Cell</td></tr></tbody></table><p><br></p>"), ""],
    ["+ Row", addTableRow, ""], ["− Row", deleteTableRow, ""], ["+ Column", addTableColumn, ""], ["− Column", deleteTableColumn, ""], ["Header row", toggleHeaderRow, ""], ["Remove table", removeTable, ""],
    ["Video", addVideo, ""], ["Align left", () => { const figure = selectedFigure(); if (!figure) return alert("Place the cursor in an image or video first."); figure.setAttribute("data-align", "left"); sync(); }, ""],
    ["Align center", () => { const figure = selectedFigure(); if (!figure) return alert("Place the cursor in an image or video first."); figure.setAttribute("data-align", "center"); sync(); }, ""], ["Align wide", () => { const figure = selectedFigure(); if (!figure) return alert("Place the cursor in an image or video first."); figure.setAttribute("data-align", "wide"); sync(); }, ""],
    ["Undo", () => command("undo"), ""], ["Redo", () => command("redo"), ""],
  ];
  return <form ref={formRef} className="mt-8 max-w-6xl space-y-5 rounded-lg bg-white p-6 shadow-sm" onSubmit={save} onInput={autosave}>
    {initial.id && <input type="hidden" name="articleId" value={initial.id} />}<div className="flex flex-wrap justify-between gap-3"><div><h1 className="text-4xl font-black">{initial.id ? "Edit article" : "New article"}</h1><p className="mt-1 text-sm text-slate-600">Use the live preview to review formatting before saving. {lastSaved && <span className="font-medium text-emerald-700">{lastSaved}</span>}</p></div><div className="flex gap-2">{hasRecovery && <><button type="button" onClick={restoreRecovery} className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-950">Restore recovered draft</button><button type="button" onClick={discardRecovery} className="rounded border px-3 py-2 text-sm">Discard recovery</button></>}<button type="button" onClick={aiDraft} disabled={generating} className="rounded bg-sky-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{generating ? "Creating draft…" : "Create with AI"}</button></div></div>
    <input className="w-full rounded border p-3 text-xl font-bold" name="title" defaultValue={initial.title} required placeholder="Headline" /><div className="grid gap-4 md:grid-cols-2"><input className="rounded border p-3" name="slug" defaultValue={initial.slug} required={!!initial.id} placeholder="Optional URL slug" /><select className="rounded border p-3" name="categoryId" defaultValue={initial.categoryId ?? ""}><option value="">Choose a category</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.label}</option>)}</select></div><textarea className="w-full rounded border p-3" name="excerpt" rows={3} defaultValue={initial.excerpt} placeholder="Standfirst / excerpt" /><input type="hidden" name="featuredMediaId" value={mediaId} />
    <div className="grid gap-5 xl:grid-cols-2"><section className="overflow-hidden rounded border"><div className="flex flex-wrap gap-2 border-b bg-slate-50 p-3">{tools.map(([label, onClick, className]) => <button type="button" key={label} onMouseDown={preserveSelection} onClick={onClick} className={`rounded border bg-white px-3 py-1 text-sm ${className}`}>{label}</button>)}<label className="cursor-pointer rounded border bg-white px-3 py-1 text-sm">{uploading ? "Uploading…" : "Upload image"}<input className="hidden" type="file" accept="image/*" disabled={uploading} onChange={(event) => upload(event.target.files?.[0])} /></label></div><div ref={editor} contentEditable suppressContentEditableWarning onInput={sync} className="article-content min-h-[32rem] p-5 text-lg leading-8 outline-none" /></section><aside className="rounded border bg-slate-50 p-6"><p className="text-xs font-bold uppercase tracking-widest text-sky-700">Live preview</p><div className="article-content mt-3 text-base leading-7" dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(previewHtml) }} /></aside></div>
    <textarea ref={body} className="hidden" name="body" defaultValue={initial.body} required />{image && <div className="flex items-center gap-3"><img src={image} alt="Featured preview" className="h-20 w-28 rounded object-cover" /><span className="text-sm text-slate-600">Featured image selected</span></div>}<p className="text-sm text-slate-500">Images include editable captions. Video embeds are restricted to YouTube and Vimeo. Content is sanitized before saving.</p>{saveError && <p className="text-sm font-medium text-red-700">{saveError}</p>}<button disabled={saving} className="rounded bg-slate-950 px-5 py-3 font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : "Save draft"}</button>
  </form>;
}
