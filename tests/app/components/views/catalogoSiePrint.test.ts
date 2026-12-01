import { describe, expect, it } from "vitest";
import { createExcelPrintDocument } from "@/app/components/views/catalogo-sie/print";
import type { CatalogoSieMetadata } from "@/types/catalogo-sie";

const metadata: CatalogoSieMetadata = {
  revision: 1,
  nombreArchivo: "catalogo.xlsx",
  extension: "xlsx",
  mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  tamanoBytes: 100,
  sha256: "hash",
  subidoAt: "2026-11-29T12:00:00.000Z",
  subidoPor: null,
};

describe("impresión del catálogo Excel", () => {
  it("prepara todas las hojas en A4 horizontal y escapa los valores del documento", () => {
    const html = createExcelPrintDocument(
      [
        {
          name: "Hoja <A>",
          rows: [["<script>alert(1)</script>"]],
          totalRowsOriginal: 1,
          totalColsOriginal: 1,
          truncated: false,
        },
        {
          name: "Hoja B",
          rows: [["Dato"]],
          totalRowsOriginal: 1,
          totalColsOriginal: 1,
          truncated: false,
        },
      ],
      metadata
    );

    expect(html).toContain("@page { size: A4 landscape");
    expect(html).toContain("Hoja &lt;A&gt;");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).toContain("Hoja B");
    expect(html).not.toContain("<script>alert(1)</script>");
  });
});
