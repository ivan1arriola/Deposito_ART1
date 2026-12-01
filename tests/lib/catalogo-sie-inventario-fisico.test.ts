import { describe, expect, it } from "vitest";
import { renderCatalogoSieVista } from "@/lib/server/catalogo-sie/catalogo-sie-parser";
import { parseExcelWorkbook } from "@/lib/server/catalogo-sie/parseExcelWorkbook";
import {
  inventarioFisicoRows,
  inventarioFisicoWorkbook,
  USUARIO_EMISOR,
} from "../fixtures/catalogoSieInventarioFisico";

describe("Inventario Físico del SIE", () => {
  it("estructura secciones, negativos y ceros iniciales sin el usuario emisor", () => {
    const inv = parseExcelWorkbook(inventarioFisicoWorkbook()).inventarioFisico;
    expect(inv).toMatchObject({
      format: "inventarioFisico",
      organismo: "Servicio de Intendencia del Ejercito",
      titulo: "Inventario Físico",
      fechaEmision: "09/06/2026  9:46:06",
      deposito: "108 - GRP.A.1",
      subtotalGeneral: 5.51,
      total: 5.51,
    });
    expect(inv?.filtros).toHaveLength(4);
    expect(inv?.filtros[0]).toEqual({
      etiqueta: "Rubro",
      valor: "desde Inventariables hasta Inventariables",
    });
    expect(inv?.secciones.map((s) => [s.titulo, s.items.length, s.subtotal])).toEqual([
      ["Aceites", 2, 2.5],
      ["Banderas", 1, 3.01],
    ]);
    expect(inv?.secciones[0].items[0].codigo).toBe("00000006");
    expect(inv?.secciones[0].items[1].cantidad).toBe(-2.5);
    expect(JSON.stringify(inv)).not.toContain("NOMBRE SECRETO");
    expect(JSON.stringify(inv)).not.toContain(USUARIO_EMISOR);
  });

  it("muestra el subtotal del archivo aunque no cuadre por un centavo", () => {
    const inv = parseExcelWorkbook(inventarioFisicoWorkbook()).inventarioFisico;
    const calculado = inv?.secciones[1].items.reduce((sum, i) => sum + i.cantidad, 0);
    expect(calculado).toBe(3);
    expect(inv?.secciones[1].subtotal).toBe(3.01);
  });

  it("devuelve null con encabezado distinto, código inválido o hoja truncada", () => {
    const distinto = inventarioFisicoRows();
    distinto[8] = ["Articulo", "Presentacion", "Descripcion", "Cantidad"];
    expect(parseExcelWorkbook(inventarioFisicoWorkbook(distinto)).inventarioFisico).toBeNull();
    const invalido = inventarioFisicoRows({ codigo: "123" });
    expect(parseExcelWorkbook(inventarioFisicoWorkbook(invalido)).inventarioFisico).toBeNull();
    const larga = [...inventarioFisicoRows(), ...Array.from({ length: 600 }, () => [])];
    larga.push([undefined, undefined, undefined, undefined]);
    larga[700] = ["00000001", "U", "X", 1];
    const result = parseExcelWorkbook(inventarioFisicoWorkbook(larga));
    expect(result.printTruncated).toBe(true);
    expect(result.inventarioFisico).toBeNull();
  });

  it("no envía al cliente las filas crudas con el usuario emisor", async () => {
    const payload = await renderCatalogoSieVista({
      extension: "xls",
      bytes: inventarioFisicoWorkbook(),
      metadata: {
        revision: 1,
        nombreArchivo: "c.xls",
        extension: "xls",
        mimeType: "application/vnd.ms-excel",
        tamanoBytes: 1,
        sha256: "h",
        subidoAt: "2026-06-09T00:00:00.000Z",
        subidoPor: null,
      },
    });
    const json = JSON.stringify(payload);
    expect(json).toContain("inventarioFisico");
    expect(json).not.toContain("NOMBRE SECRETO");
    expect(json).not.toContain("martes");
  });

  it("solo toma como filtros las filas con etiqueta conocida", () => {
    const inv = parseExcelWorkbook(inventarioFisicoWorkbook()).inventarioFisico;
    expect(inv?.filtros.map((f) => f.etiqueta)).toEqual([
      "Rubro",
      "Familia",
      "Deposito",
      "Articulo",
    ]);
  });
});
