import sanitizeHtml from "sanitize-html";

const allowedTags = [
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
];

export function sanitizeCatalogoHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags,
    allowedAttributes: {
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
      a: ["href", "target", "rel"],
    },
    allowedSchemes: ["http", "https"],
    allowProtocolRelative: false,
    nonTextTags: [
      "script",
      "style",
      "iframe",
      "object",
      "embed",
      "svg",
      "math",
      "noscript",
      "textarea",
      "option",
    ],
    transformTags: {
      a: (tagName, attributes) => {
        const href = attributes.href?.trim();
        const attribs: Record<string, string> =
          href && /^https?:\/\//i.test(href)
            ? { href, target: "_blank", rel: "noopener noreferrer" }
            : {};
        return { tagName, attribs };
      },
    },
  });
}
