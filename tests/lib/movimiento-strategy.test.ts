import { describe, expect, it } from "vitest";
import { getMovimientoStrategy } from "@/lib/movimientos/movimiento-strategy";

describe("estrategias de validación de movimientos", () => {
  it.each(["ENTREGA", "DEVOLUCION"])("restringe %s a personal y equipos", (tipo) => {
    const strategy = getMovimientoStrategy(tipo);
    expect(strategy).toBeDefined();
    expect(strategy?.acceptsRecipient("PERSONAL")).toBe(true);
    expect(strategy?.acceptsRecipient("EXTERNO")).toBe(false);
    expect(strategy?.acceptsRecipient("RECINTO")).toBe(false);
    expect(strategy?.acceptsArticles).toBe(false);
    expect(strategy?.acceptsCreatePayload(true, false)).toBe(true);
    expect(strategy?.acceptsCreatePayload(false, true)).toBe(false);
    expect(strategy?.acceptsUpdatePayload(false, true, true)).toBe(false);
    expect(strategy?.acceptsUpdatePayload(true, true, false)).toBe(true);
    expect(strategy?.acceptsItems(1, 0)).toBe(true);
    expect(strategy?.acceptsItems(0, 1)).toBe(false);
  });

  it("permite asignaciones a los tres tipos de destinatario", () => {
    const strategy = getMovimientoStrategy("ASIGNACION");
    expect(strategy?.acceptsRecipient("PERSONAL")).toBe(true);
    expect(strategy?.acceptsRecipient("EXTERNO")).toBe(true);
    expect(strategy?.acceptsRecipient("RECINTO")).toBe(true);
    expect(strategy?.acceptsArticles).toBe(true);
  });

  it("distingue alta de rectificación de asignaciones", () => {
    const strategy = getMovimientoStrategy("ASIGNACION");
    expect(strategy?.acceptsCreatePayload(false, false)).toBe(false);
    expect(strategy?.acceptsCreatePayload(false, true)).toBe(true);
    expect(strategy?.acceptsCreatePayload(true, false)).toBe(true);
    expect(strategy?.acceptsUpdatePayload(false, true, false)).toBe(true);
    expect(strategy?.acceptsUpdatePayload(false, false, false)).toBe(false);
    expect(strategy?.acceptsUpdatePayload(false, false, true)).toBe(true);
    expect(strategy?.acceptsItems(0, 0)).toBe(false);
    expect(strategy?.acceptsItems(0, 1)).toBe(true);
    expect(strategy?.acceptsItems(1, 0)).toBe(true);
  });

  it.each(["PRESTAMO", "", "INVALIDO", "__proto__"])("rechaza %s", (tipo) => {
    expect(getMovimientoStrategy(tipo)).toBeUndefined();
  });
});
