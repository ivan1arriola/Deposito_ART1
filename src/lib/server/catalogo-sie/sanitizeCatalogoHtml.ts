const ALLOWED_HTML_TAGS = new Set([
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "br",
  "hr",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "ul",
  "ol",
  "li",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "blockquote",
  "pre",
  "code",
  "sup",
  "sub",
  "a",
]);

export function sanitizeCatalogoHtml(rawHtml: string): string {
  let html = rawHtml
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|noscript)\b[^>]*\/?>/gi, "");

  const tagPattern = /<\/?([a-zA-Z0-9-]+)([^>]*)>/g;
  html = html.replace(tagPattern, (fullMatch, rawTag: string, attrs: string) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_HTML_TAGS.has(tag)) {
      return "";
    }
    if (fullMatch.startsWith("</")) {
      return `</${tag}>`;
    }
    if (tag === "br" || tag === "hr") {
      return `<${tag} />`;
    }

    const safeAttrs: string[] = [];
    if (tag === "td" || tag === "th") {
      const colspan = attrs.match(/\bcolspan\s*=\s*["']?(\d{1,2})["']?/i);
      const rowspan = attrs.match(/\browspan\s*=\s*["']?(\d{1,2})["']?/i);
      if (colspan) safeAttrs.push(`colspan="${colspan[1]}"`);
      if (rowspan) safeAttrs.push(`rowspan="${rowspan[1]}"`);
    } else if (tag === "a") {
      const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const href = (hrefMatch?.[1] ?? hrefMatch?.[2] ?? "").trim();
      if (/^https?:\/\//i.test(href)) {
        const escapedHref = href.replace(/"/g, "&quot;");
        safeAttrs.push(`href="${escapedHref}"`, 'target="_blank"', 'rel="noopener noreferrer"');
      }
    }

    return safeAttrs.length > 0 ? `<${tag} ${safeAttrs.join(" ")}>` : `<${tag}>`;
  });

  return html;
}
