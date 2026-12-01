import { describe, expect, it } from "vitest";
import { createInventarioFisicoPrintDocument } from "@/app/components/views/catalogo-sie/printInventarioFisico";
import { parseExcelWorkbook } from "@/lib/server/catalogo-sie/parseExcelWorkbook";
import type { CatalogoSieMetadata } from "@/types/catalogo-sie";
import {
  inventarioFisicoWorkbook,
  USUARIO_EMISOR,
} from "../../../fixtures/catalogoSieInventarioFisico";

const metadata: CatalogoSieMetadata = {
  revision: 1,
  nombreArchivo: "catalogo.xls",
  extension: "xls",
  mimeType: "application/vnd.ms-excel",
  tamanoBytes: 1,
  sha256: "h",
  subidoAt: "2026-06-09T00:00:00.000Z",
  subidoPor: null,
};

describe("impresión del Inventario Físico", () => {
  const inventario = parseExcelWorkbook(inventarioFisicoWorkbook()).inventarioFisico;
  if (!inventario) throw new Error("fixture inválido");
  const html = createInventarioFisicoPrintDocument(inventario, metadata);

  it("imprime A4 horizontal con secciones, subtotales y total, sin el usuario emisor", () => {
    expect(html).toContain("size: A4 landscape");
    expect(html).toContain(
      "Existencias del Servicio de Intendencia del Ejército (SIE) — referencia"
    );
    expect(html).toContain("Negativo en SIE");
    expect(html).toContain("Subtotal general 5,51");
    expect(html.match(/<thead>/g)).toHaveLength(2);
    expect(html).not.toContain("NOMBRE SECRETO");
    expect(html).not.toContain(USUARIO_EMISOR);
  });

  it("escapa el texto del archivo", () => {
    expect(html).not.toContain("<script>alert(1)");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });
});
