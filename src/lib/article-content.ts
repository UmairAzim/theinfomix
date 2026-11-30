const escapeHtml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
const allowedTags = new Set(["p", "h2", "h3", "strong", "b", "em", "i", "u", "ul", "ol", "li", "blockquote", "a", "hr", "table", "thead", "tbody", "tr", "th", "td", "figure", "img", "figcaption", "br"]);

function plainTextToHtml(value: string) {
  return value.split(/\n{2,}/).filter(Boolean).map((block) => {
    const heading = block.match(/^##\s+(.+)$/m);
    if (heading) return `<h2>${escapeHtml(heading[1])}</h2>`;
    return `<p>${escapeHtml(block).replaceAll("\n", "<br>")}</p>`;
  }).join("");
}

export function sanitizeArticleHtml(value: string) {
  const source = /<\/?[a-z][\s\S]*>/i.test(value) ? value : plainTextToHtml(value);
  return source.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|iframe|object|embed|form)[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<\s*(\/?)\s*([a-z0-9]+)([^>]*)>/gi, (_match, closing, rawTag: string, attributes: string) => {
    const tag = rawTag.toLowerCase();
    if (!allowedTags.has(tag)) return "";
    if (closing) return `</${tag}>`;
    if (tag === "a") {
      const href = attributes.match(/href\s*=\s*["']([^"']+)["']/i)?.[1] ?? "";
      return /^https?:\/\//i.test(href) || /^mailto:/i.test(href) ? `<a href="${escapeHtml(href)}" rel="noopener noreferrer" target="_blank">` : "<a>";
    }
    if (tag === "img") {
      const src = attributes.match(/src\s*=\s*["']([^"']+)["']/i)?.[1] ?? "";
      const alt = attributes.match(/alt\s*=\s*["']([^"']*)["']/i)?.[1] ?? "";
      return /^https:\/\//i.test(src) ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}">` : "";
    }
    return tag === "hr" || tag === "br" ? `<${tag}>` : `<${tag}>`;
  });
}

export function articleHeadings(value: string) {
  return [...sanitizeArticleHtml(value).matchAll(/<h[2-3][^>]*>([\s\S]*?)<\/h[2-3]>/gi)].map((match) => match[1].replace(/<[^>]+>/g, "").trim()).filter(Boolean);
}
