import { describe, expect, it } from "vitest";
import { parseDocxDocument } from "@/lib/server/catalogo-sie/parseDocxDocument";
import { probeCatalogoSieParsable } from "@/lib/server/catalogo-sie/catalogo-sie-parser";
import { validateCatalogoSieFile } from "@/lib/server/catalogo-sie/catalogo-sie-validation";

// Synthetic OOXML fixture: content types, package relationship, paragraph and table.
// Contains no user data and requires no external files.
const documentBytes = Buffer.from(
    "UEsDBBQAAAAAAAAAIQDMVIwQnAEAAJwBAAATAAAAW0NvbnRlbnRfVHlwZXNdLnhtbDw/eG1sIHZl" +
    "cnNpb249IjEuMCIgZW5jb2Rpbmc9IlVURi04Ij8+PFR5cGVzIHhtbG5zPSJodHRwOi8vc2NoZW1h" +
    "cy5vcGVueG1sZm9ybWF0cy5vcmcvcGFja2FnZS8yMDA2L2NvbnRlbnQtdHlwZXMiPjxEZWZhdWx0" +
    "IEV4dGVuc2lvbj0icmVscyIgQ29udGVudFR5cGU9ImFwcGxpY2F0aW9uL3ZuZC5vcGVueG1sZm9y" +
    "bWF0cy1wYWNrYWdlLnJlbGF0aW9uc2hpcHMreG1sIi8+PERlZmF1bHQgRXh0ZW5zaW9uPSJ4bWwi" +
    "IENvbnRlbnRUeXBlPSJhcHBsaWNhdGlvbi94bWwiLz48T3ZlcnJpZGUgUGFydE5hbWU9Ii93b3Jk" +
    "L2RvY3VtZW50LnhtbCIgQ29udGVudFR5cGU9ImFwcGxpY2F0aW9uL3ZuZC5vcGVueG1sZm9ybWF0" +
    "cy1vZmZpY2Vkb2N1bWVudC53b3JkcHJvY2Vzc2luZ21sLmRvY3VtZW50Lm1haW4reG1sIi8+PC9U" +
    "eXBlcz5QSwMEFAAAAAAAAAAhADZX3twYAQAAGAEAAAsAAABfcmVscy8ucmVsczw/eG1sIHZlcnNp" +
    "b249IjEuMCIgZW5jb2Rpbmc9IlVURi04Ij8+PFJlbGF0aW9uc2hpcHMgeG1sbnM9Imh0dHA6Ly9z" +
    "Y2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9wYWNrYWdlLzIwMDYvcmVsYXRpb25zaGlwcyI+PFJl" +
    "bGF0aW9uc2hpcCBJZD0icklkMSIgVHlwZT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMu" +
    "b3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcy9vZmZpY2VEb2N1bWVudCIgVGFy" +
    "Z2V0PSJ3b3JkL2RvY3VtZW50LnhtbCIvPjwvUmVsYXRpb25zaGlwcz5QSwMEFAAAAAAAAAAhAEHk" +
    "j2JgAQAAYAEAABEAAAB3b3JkL2RvY3VtZW50LnhtbDw/eG1sIHZlcnNpb249IjEuMCIgZW5jb2Rp" +
    "bmc9IlVURi04Ij8+PHc6ZG9jdW1lbnQgeG1sbnM6dz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZv" +
    "cm1hdHMub3JnL3dvcmRwcm9jZXNzaW5nbWwvMjAwNi9tYWluIj48dzpib2R5Pjx3OnA+PHc6cj48" +
    "dzp0PkNhdCYjMjI1O2xvZ28gZGUgcHJ1ZWJhPC93OnQ+PC93OnI+PC93OnA+PHc6dGJsPjx3OnRi" +
    "bEdyaWQ+PHc6Z3JpZENvbCB3Onc9IjIwMDAiLz48L3c6dGJsR3JpZD48dzp0cj48dzp0Yz48dzpw" +
    "Pjx3OnI+PHc6dD5SZWZlcmVuY2lhIDAwMTwvdzp0PjwvdzpyPjwvdzpwPjwvdzp0Yz48L3c6dHI+" +
    "PC93OnRibD48dzpzZWN0UHIvPjwvdzpib2R5Pjwvdzpkb2N1bWVudD5QSwECFAAUAAAAAAAAACEA" +
    "zFSMEJwBAACcAQAAEwAAAAAAAAAAAAAAAAAAAAAAW0NvbnRlbnRfVHlwZXNdLnhtbFBLAQIUABQA" +
    "AAAAAAAAIQA2V97cGAEAABgBAAALAAAAAAAAAAAAAAAAAM0BAABfcmVscy8ucmVsc1BLAQIUABQA" +
    "AAAAAAAAIQBB5I9iYAEAAGABAAARAAAAAAAAAAAAAAAAAA4DAAB3b3JkL2RvY3VtZW50LnhtbFBL" +
    "BQYAAAAAAwADALkAAACdBAAAAAA=",
  "base64"
);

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
