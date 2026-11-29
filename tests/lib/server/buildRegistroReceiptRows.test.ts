import { describe, expect, it } from "vitest";
import { buildRegistroReceiptRows } from "@/lib/server/buildRegistroReceiptRows";

const registro = {
  equipos: [{ cantidad: 2, equipo: { nombre: "Equipo" }, comentarioEntrega: "Detalle" }],
  articulos: [
    { cantidad: 3, articulo: { nombre: "Resma", tipo: "OFICINA" } },
    { cantidad: 4, articulo: { nombre: "Detergente", tipo: "LIMPIEZA" } },
  ],
};

describe("Contenido del recibo de asignación", () => {
  it("conserva el recibo completo por defecto", () => {
    expect(buildRegistroReceiptRows(registro, false).map((row) => row.efecto)).toEqual([
      "Equipo",
      "Resma (Art. OFICINA)",
      "Detergente (Art. LIMPIEZA)",
    ]);
  });

  it("omite ambos tipos de artículos sin modificar los equipos", () => {
    expect(buildRegistroReceiptRows(registro, true)).toEqual([
      { cantidad: "2", efecto: "Equipo", observaciones: "Detalle" },
    ]);
    expect(buildRegistroReceiptRows({ equipos: [], articulos: registro.articulos }, true)).toEqual(
      []
    );
  });
});
