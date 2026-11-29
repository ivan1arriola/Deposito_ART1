import { describe, expect, it } from "vitest";
import { deriveRegistroEditorState } from "@/app/components/modals/deriveRegistroEditorState";

const base = {
  modo: "crear",
  tipo: "ENTREGA",
  ci: " 12345678 ",
  ciList: [],
  destinatarioTipo: "PERSONAL",
  incluirFueraDeHoja: false,
} satisfies Parameters<typeof deriveRegistroEditorState>[0];

describe("deriveRegistroEditorState", () => {
  it("conserva la selección de CI, deduplicación y fallback", () => {
    expect(deriveRegistroEditorState(base).selectedCis).toEqual(["12345678"]);
    expect(deriveRegistroEditorState({ ...base, ci: "" }).selectedCis).toEqual([]);
    expect(
      deriveRegistroEditorState({ ...base, ciList: ["1", "2", "1"] }).selectedCis
    ).toEqual(["1", "2"]);
  });

  it("conserva la visibilidad de destinatarios y el modo de rectificación", () => {
    expect(deriveRegistroEditorState(base).showPersonalDestinatarios).toBe(true);
    const rectification = deriveRegistroEditorState({ ...base, modo: "rectificar" });
    expect(rectification.isRectificacion).toBe(true);
    expect(rectification.showPersonalDestinatarios).toBe(false);
    const recinto = deriveRegistroEditorState({ ...base, destinatarioTipo: "RECINTO" });
    const externo = deriveRegistroEditorState({ ...base, destinatarioTipo: "EXTERNO" });
    expect([recinto.showRecintoFields, recinto.showExternoFields]).toEqual([true, false]);
    expect([externo.showRecintoFields, externo.showExternoFields]).toEqual([false, true]);
  });

  it("conserva la política de equipos fuera de hoja", () => {
    expect(deriveRegistroEditorState(base).includeInactiveItems).toBe(false);
    expect(
      deriveRegistroEditorState({ ...base, incluirFueraDeHoja: true }).includeInactiveItems
    ).toBe(true);
    const rectification = deriveRegistroEditorState({
      ...base,
      modo: "rectificar",
      incluirFueraDeHoja: true,
    });
    expect(rectification.canIncludeFueraDeHoja).toBe(false);
    expect(rectification.includeInactiveItems).toBe(false);
    const assignment = deriveRegistroEditorState({ ...base, tipo: "ASIGNACION" });
    expect(assignment.canIncludeFueraDeHoja).toBe(true);
    expect(assignment.includeInactiveItems).toBe(true);
    const returnMovement = deriveRegistroEditorState({ ...base, tipo: "DEVOLUCION" });
    expect(returnMovement.canIncludeFueraDeHoja).toBe(false);
  });

  it("conserva exactamente las condiciones de impresión de recibos", () => {
    expect(deriveRegistroEditorState(base).canPrintReceipt).toBe(false);
    expect(
      deriveRegistroEditorState({ ...base, destinatarioTipo: "RECINTO" }).canPrintReceipt
    ).toBe(true);
    expect(
      deriveRegistroEditorState({ ...base, destinatarioTipo: "EXTERNO" }).canPrintReceipt
    ).toBe(true);
    const assignment = { ...base, tipo: "ASIGNACION" } as const;
    expect(deriveRegistroEditorState(assignment).canPrintReceipt).toBe(true);
    expect(
      deriveRegistroEditorState({ ...assignment, ciList: ["1", "2"] }).canPrintReceipt
    ).toBe(false);
    expect(deriveRegistroEditorState({ ...assignment, modo: "rectificar" }).canPrintReceipt).toBe(
      false
    );
  });
});
