import { describe, expect, it, vi } from "vitest";
import { parseExcelWorkbook } from "@/lib/server/catalogo-sie/parseExcelWorkbook";
import { inventarioFisicoWorkbook } from "../fixtures/catalogoSieInventarioFisico";

vi.mock("@/lib/server/catalogo-sie/parseInventarioFisico", () => ({
  parseInventarioFisico: () => {
    throw new Error("falla inesperada");
  },
}));

describe("Inventario Físico ante errores del detector", () => {
  it("cae a la grilla genérica sin romper el archivo", () => {
    const result = parseExcelWorkbook(inventarioFisicoWorkbook());
    expect(result.inventarioFisico).toBeNull();
    expect(result.sheets[0].rows.length).toBeGreaterThan(10);
  });
});
