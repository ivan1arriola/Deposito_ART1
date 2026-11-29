// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createPrestamoEditDraft } from "@/app/components/views/prestamos/createPrestamoEditDraft";
import { validatePrestamoEditDraft } from "@/app/components/views/prestamos/validatePrestamoEditDraft";
import { buildPrestamoEditPayload } from "@/app/components/views/prestamos/buildPrestamoEditPayload";
import { usePrestamoEdit } from "@/app/components/views/prestamos/usePrestamoEdit";
import type { PrestamoEditDraft } from "@/app/components/views/prestamos/PrestamoEditDraft";

afterEach(cleanup);

const loan = {
  prestamoId: "1",
  clasePrestamo: "EXTERNO",
  destinatarioNombre: "Pérez, Ana",
  destinatarioTipo: "EXTERNO",
  destinatarioGrado: "Tte.",
  destinatarioCi: "12345672",
  destinatarioUnidadDestino: "Unidad",
  fechaPrestamo: "20/11/2026",
  fechaDevolucion: "28/11/2026",
  estado: "DEVUELTO",
  equipos: [
    {
      equipoId: "a",
      nombre: "Casco",
      cantidad: 2,
      estadoEntrega: "BUENO",
      estadoDevolucion: "REGULAR",
      comentarioEntrega: " Entrega ",
      comentarioDevolucion: " Devuelto ",
    },
  ],
} as PrestamoEditDraft["prestamo"];

function validDraft(): PrestamoEditDraft {
  return { ...createPrestamoEditDraft(loan), motivo: " Corrección ", clasePrestamo: "PENDIENTE" };
}

describe("Borrador administrativo de préstamos", () => {
  it("conserva los datos externos y la devolución al abrir", () => {
    const draft = createPrestamoEditDraft(loan);
    expect(draft.destinatarioExternoNombre).toBe("Ana");
    expect(draft.destinatarioExternoApellido).toBe("Pérez");
    expect(draft.equipos[0].cantidad).toBe("2");
    expect(draft.equipos[0].estadoDevolucion).toBe("REGULAR");
    expect(draft.motivo).toBe("");
  });

  it("mantiene el orden de validación y las reglas por clase", () => {
    const draft = validDraft();
    expect(validatePrestamoEditDraft({ ...draft, motivo: "" })).toMatch(/motivo/);
    const invalid = { ...draft, equipos: [{ ...draft.equipos[0], cantidad: "1.5" }] };
    expect(validatePrestamoEditDraft(invalid)).toMatch(/cantidades/);
    expect(validatePrestamoEditDraft({ ...draft, clasePrestamo: "INTERNO" })).toMatch(/interno/);
    const external = { ...draft, clasePrestamo: "EXTERNO" as const };
    expect(validatePrestamoEditDraft({ ...external, destinatarioExternoGrado: "" })).toMatch(
      /Completa grado/
    );
    expect(validatePrestamoEditDraft({ ...external, destinatarioExternoCi: "1" })).toMatch(/CI/);
    expect(validatePrestamoEditDraft(draft)).toBeNull();
  });

  it("construye el payload y omite devolución en préstamos vigentes", () => {
    const draft = validDraft();
    const payload = buildPrestamoEditPayload(draft);
    expect(payload.motivo).toBe("Corrección");
    expect(payload.destinatarioExterno).toBeUndefined();
    expect(payload.equipos[0]).toEqual({
      equipoId: "a",
      cantidad: 2,
      estadoEntrega: "BUENO",
      comentarioEntrega: "Entrega",
      estadoDevolucion: "REGULAR",
      comentarioDevolucion: "Devuelto",
    });
    const pending = { ...draft, prestamo: { ...loan, estado: "PENDIENTE" as const } };
    const pendingPayload = buildPrestamoEditPayload(pending);
    expect(pendingPayload.fechaDevolucion).toBeUndefined();
    expect(pendingPayload.equipos[0].estadoDevolucion).toBeUndefined();
  });

  it("mantiene el borrador ante error y lo cierra solo tras guardar", async () => {
    const save = vi.fn();
    save.mockRejectedValueOnce(new Error("Error remoto")).mockResolvedValueOnce(undefined);
    const onEdited = vi.fn();
    const { result } = renderHook(() => usePrestamoEdit(save, onEdited));
    act(() => result.current.openEditDialog(loan));
    await act(() => result.current.submitEditDialog());
    expect(save).not.toHaveBeenCalled();
    act(() => result.current.setEditDialog(validDraft()));
    await act(() => result.current.submitEditDialog());
    expect(result.current.editDialogError).toBe("Error remoto");
    expect(result.current.editDialog).not.toBeNull();
    expect(onEdited).not.toHaveBeenCalled();
    await act(() => result.current.submitEditDialog());
    expect(result.current.editDialog).toBeNull();
    expect(onEdited).toHaveBeenCalledWith("1");
  });
});
