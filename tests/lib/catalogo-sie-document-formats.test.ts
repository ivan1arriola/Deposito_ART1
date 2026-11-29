import { describe, expect, it, vi } from "vitest";
import mammoth from "mammoth";
import { PDFDocument } from "pdf-lib";
import { parseDocxDocument } from "@/lib/server/catalogo-sie/parseDocxDocument";
import { sanitizeCatalogoHtml } from "@/lib/server/catalogo-sie/sanitizeCatalogoHtml";
import { validateCatalogoPdf } from "@/lib/server/catalogo-sie/validateCatalogoPdf";

vi.mock("mammoth", () => ({
  default: { convertToHtml: vi.fn() },
}));

describe("Documentos del catálogo SIE", () => {
  it("sanea el HTML de Word sin truncar un documento corto", async () => {
    vi.mocked(mammoth.convertToHtml).mockResolvedValue({
      value: "<p>Texto</p><script>contenido activo</script>",
      messages: [],
    });
    await expect(parseDocxDocument(Buffer.from("documento"))).resolves.toEqual({
      html: "<p>Texto</p>",
      printTruncated: false,
      printLimitReason: null,
    });
  });

  it("recorta el documento Word extenso conservando HTML equilibrado", async () => {
    vi.mocked(mammoth.convertToHtml).mockResolvedValue({
      value: "<p>Inicio</p><p>" + "a".repeat(350_000) + "</p>",
      messages: [],
    });
    const result = await parseDocxDocument(Buffer.from("documento"));
    expect(result.html).toMatch(/^<p>Inicio<\/p><p>a+<\/p>$/);
    expect(result.html.length).toBeLessThanOrEqual(350_000);
    expect(sanitizeCatalogoHtml(result.html)).toBe(result.html);
    expect(result.printTruncated).toBe(true);
    expect(result.printLimitReason).toContain("Descargar original");
  });

  it("rechaza un PDF sin páginas y admite uno con páginas", async () => {
    const pdf = await PDFDocument.create();
    const empty = await pdf.save({ addDefaultPage: false });
    await expect(validateCatalogoPdf(Buffer.from(empty))).rejects.toThrow("no contiene páginas");
    pdf.addPage();
    const valid = await pdf.save();
    await expect(validateCatalogoPdf(Buffer.from(valid))).resolves.toBeUndefined();
  });
});
