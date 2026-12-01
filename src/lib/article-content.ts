const escapeHtml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
const allowedTags = new Set(["p", "h2", "h3", "strong", "b", "em", "i", "u", "ul", "ol", "li", "blockquote", "a", "hr", "table", "thead", "tbody", "tr", "th", "td", "figure", "img", "figcaption", "iframe", "br"]);
const safeInternalPath = (value: string) => value.startsWith("/") && !value.startsWith("//");
const safeVideoUrl = (value: string) => { try { const url = new URL(value); return url.protocol === "https:" && ["www.youtube-nocookie.com", "www.youtube.com", "player.vimeo.com"].includes(url.hostname); } catch { return false; } };

function plainTextToHtml(value: string) { return value.split(/\n{2,}/).filter(Boolean).map((block) => { const heading = block.match(/^##\s+(.+)$/m); return heading ? `<h2>${escapeHtml(heading[1])}</h2>` : `<p>${escapeHtml(block).replaceAll("\n", "<br>")}</p>`; }).join(""); }
function attribute(attributes: string, name: string) { return attributes.match(new RegExp(`${name}\\s*=\\s*["']([^"']*)["']`, "i"))?.[1] ?? ""; }

export function sanitizeArticleHtml(value: string) {
  const source = /<\/?[a-z][\s\S]*>/i.test(value) ? value : plainTextToHtml(value);
  return source.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|object|embed|form)[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<\s*(\/?)\s*([a-z0-9]+)([^>]*)>/gi, (_match, closing, rawTag: string, attributes: string) => {
    const tag = rawTag.toLowerCase(); if (!allowedTags.has(tag)) return ""; if (closing) return `</${tag}>`;
    if (tag === "a") { const href = attribute(attributes, "href"); return /^https?:\/\//i.test(href) || /^mailto:/i.test(href) || safeInternalPath(href) ? `<a href="${escapeHtml(href)}"${/^https?:\/\//i.test(href) ? " rel=\"noopener noreferrer\" target=\"_blank\"" : ""}>` : "<a>"; }
    if (tag === "img") { const src = attribute(attributes, "src"); const alt = attribute(attributes, "alt"); return /^https:\/\//i.test(src) ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}">` : ""; }
    if (tag === "iframe") { const src = attribute(attributes, "src"); const title = attribute(attributes, "title") || "Embedded video"; return safeVideoUrl(src) ? `<iframe src="${escapeHtml(src)}" title="${escapeHtml(title)}" loading="lazy" allowfullscreen></iframe>` : ""; }
    if (tag === "figure") { const alignment = attribute(attributes, "data-align"); return ["left", "center", "wide"].includes(alignment) ? `<figure data-align="${alignment}">` : "<figure>"; }
    return tag === "hr" || tag === "br" ? `<${tag}>` : `<${tag}>`;
  });
}

export function articleHeadings(value: string) { return [...sanitizeArticleHtml(value).matchAll(/<h[2-3][^>]*>([\s\S]*?)<\/h[2-3]>/gi)].map((match) => match[1].replace(/<[^>]+>/g, "").trim()).filter(Boolean); }
