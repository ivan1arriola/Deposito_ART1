import { escapeHtml } from "./escapeHtml";

const allowedTags = new Set(
  "h1 h2 h3 h4 h5 h6 p br hr strong b em i u s ul ol li table thead tbody tfoot tr th td blockquote pre code sup sub a".split(
    " "
  )
);

function tableSpan(element: Element, name: string): string {
  const value = element.getAttribute(name);
  return value && /^\d{1,3}$/.test(value) ? ` ${name}="${value}"` : "";
}

function serializeNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return escapeHtml(node.textContent ?? "");
  if (!(node instanceof Element) || !allowedTags.has(node.localName)) return "";
  const tag = node.localName;
  if (tag === "br" || tag === "hr") return `<${tag}>`;
  const attributes =
    tag === "td" || tag === "th" ? tableSpan(node, "colspan") + tableSpan(node, "rowspan") : "";
  const content = Array.from(node.childNodes, serializeNode).join("");
  return `<${tag}${attributes}>${content}</${tag}>`;
}

export function sanitizeWordMarkup(html: string): string {
  const template = document.createElement("template");
  template.innerHTML = html;
  return Array.from(template.content.childNodes, serializeNode).join("");
}
