import { describe, expect, it } from "vitest";
import { parseDocxDocument } from "@/lib/server/catalogo-sie/parseDocxDocument";
import { probeCatalogoSieParsable } from "@/lib/server/catalogo-sie/catalogo-sie-parser";
import { validateCatalogoSieFile } from "@/lib/server/catalogo-sie/catalogo-sie-validation";

import { catalogoSieDocxBytes as documentBytes } from "../fixtures/catalogoSieDocx";

describe("Documento Word real del catálogo SIE", () => {
  it("acepta un paquete DOCX válido y conserva el orden del contenido", async () => {
    expect(validateCatalogoSieFile({ fileName: "catalogo.docx", bytes: documentBytes }).ok).toBe(
      true
    );
    await expect(probeCatalogoSieParsable("docx", documentBytes)).resolves.toBeUndefined();
    const result = await parseDocxDocument(documentBytes);
    expect(result.html).toContain("<p>Catálogo de prueba</p>");
    expect(result.html).toContain("<table>");
    expect(result.html).toContain("Referencia 001");
    expect(result.html.indexOf("Catálogo de prueba")).toBeLessThan(result.html.indexOf("<table>"));
    expect(result.printTruncated).toBe(false);
  });

  it("rechaza un DOCX incompleto antes de procesarlo", async () => {
    const incomplete = documentBytes.subarray(0, documentBytes.length - 22);
    await expect(probeCatalogoSieParsable("docx", incomplete)).rejects.toThrow();
  });
});
