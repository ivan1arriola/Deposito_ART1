import { describe, expect, it } from "vitest";
import { resolvePrestamoState } from "@/lib/prestamos/resolvePrestamoState";
import { mapPrestamoEquipo } from "@/lib/prestamos/mapPrestamoEquipo";

describe("estado del préstamo", () => {
  it("mantiene los datos activos cuando no existe historial", () => {
    const activo = { reciboNumero: "PR-42" };
    expect(resolvePrestamoState(activo, null)).toEqual({
      kind: "ACTIVO",
      estado: "PENDIENTE",
      activo,
    });
  });

  it("prioriza el historial aunque exista un registro activo", () => {
    expect(resolvePrestamoState({}, {})).toEqual({
      kind: "DEVUELTO",
      estado: "DEVUELTO",
      errorDevolucion: "El préstamo ya fue devuelto.",
    });
  });

  it("preserva el estado de presentación de un préstamo sin registros", () => {
    expect(resolvePrestamoState(null, null)).toEqual({
      kind: "SIN_ACTIVO",
      estado: "PENDIENTE",
      errorDevolucion: "El préstamo no tiene estado activo.",
    });
  });
});

describe("mapper de equipo de préstamo", () => {
  it("serializa el identificador y conserva condiciones y comentarios", () => {
    expect(
      mapPrestamoEquipo({
        equipo: { equipoId: 42n, nombre: "Equipo de prueba" },
        cantidad: 2,
        estadoEntrega: "BUENO",
        comentarioEntrega: null,
        estadoDevolucion: "REGULAR",
        comentarioDevolucion: "Revisión",
      })
    ).toEqual({
      equipoId: "42",
      nombre: "Equipo de prueba",
      cantidad: 2,
      estadoEntrega: "BUENO",
      comentarioEntrega: null,
      estadoDevolucion: "REGULAR",
      comentarioDevolucion: "Revisión",
    });
  });
});
