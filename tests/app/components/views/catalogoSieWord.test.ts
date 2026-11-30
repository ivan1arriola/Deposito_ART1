// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { sanitizeWordMarkup } from "@/app/components/views/catalogo-sie/sanitizeWordMarkup";
import { createWordPrintDocument } from "@/app/components/views/catalogo-sie/createWordPrintDocument";
import type { CatalogoSieMetadata } from "@/types/catalogo-sie";

const metadata: CatalogoSieMetadata = {
  revision: 1,
  nombreArchivo: "catalogo.docx",
  extension: "docx",
  mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  tamanoBytes: 100,
  sha256: "hash",
  subidoAt: "2026-11-29T12:00:00Z",
  subidoPor: null,
};

describe("Impresión y aislamiento de Word", () => {
  it("conserva estructuras documentales, texto y spans válidos", () => {
    const input =
      '<h1>Título</h1><p>A &amp; B<br></p><table><tr><td colspan="2">C</td></tr></table>';
    const html = sanitizeWordMarkup(input);
    expect(html).toContain("<h1>Título</h1>");
    expect(html).toContain("<p>A &amp; B<br></p>");
    expect(html).toContain('<td colspan="2">C</td>');
  });

  it("elimina código activo y atributos no admitidos", () => {
    const input =
      '<p onclick="evil()">Texto</p><script>evil()</script><img src="x"><a href="javascript:evil()">Link</a>';
    expect(sanitizeWordMarkup(input)).toBe("<p>Texto</p><a>Link</a>");
  });

  it("construye impresión vertical con política restrictiva", () => {
    const html = createWordPrintDocument("<p>Contenido</p>", metadata);
    expect(html).toContain("@page { size: A4 portrait");
    expect(html).toContain("Content-Security-Policy");
    expect(html).toContain("<p>Contenido</p>");
  });
});
