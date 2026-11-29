import { sanitizeCatalogoHtml } from "./sanitizeCatalogoHtml";

export function truncateCatalogoHtml(html: string, limit: number): string {
  if (html.length <= limit) return html;
  // The parser closes open elements; reserve room for the generated closing tags.
  let end = limit;
  while (end > 0) {
    const prefix = html.slice(0, end);
    const balanced = sanitizeCatalogoHtml(prefix);
    if (balanced.length <= limit) return balanced;
    end = Math.floor(end * 0.8);
  }
  return "";
}
