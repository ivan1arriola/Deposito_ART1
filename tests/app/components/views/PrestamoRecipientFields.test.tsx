// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PrestamoRecipientFields } from "@/app/components/views/prestamos/PrestamoRecipientFields";
import { EMPTY_PRESTAMO_DRAFT } from "@/types/forms/PrestamoDraft";

afterEach(cleanup);

function props() {
  return {
    draft: EMPTY_PRESTAMO_DRAFT,
    destinatarioOptions: [{ ci: "12345678", label: "Sdo. Pérez, Juan" }],
    actuanteOptions: [{ ci: "87654321", label: "Tte. Díaz, Ana" }],
    saving: false,
    onChange: vi.fn(),
  };
}

describe("PrestamoRecipientFields", () => {
  it("conserva categorías, selección interna y actuante", () => {
    const p = props();
    render(<PrestamoRecipientFields {...p} detailed />);
    fireEvent.change(screen.getByLabelText("Clase de préstamo"), {
      target: { value: "EXTERNO" },
    });
    fireEvent.change(screen.getByLabelText("Tipo destinatario"), {
      target: { value: "OFICIAL" },
    });
    const recipient = screen.getByPlaceholderText(/Buscar subalternos/);
    fireEvent.focus(recipient);
    fireEvent.mouseDown(screen.getByRole("button", { name: /Pérez/ }));
    const actuante = screen.getByPlaceholderText(/Buscar oficial, suboficial o sargento/);
    fireEvent.focus(actuante);
    fireEvent.mouseDown(screen.getByRole("button", { name: /Díaz/ }));
    expect(p.onChange.mock.calls).toEqual([
      ["clasePrestamo", "EXTERNO"],
      ["destinatarioTipo", "OFICIAL"],
      ["destinatarioCi", "12345678"],
      ["actuanteCi", "87654321"],
    ]);
  });

  it("conserva los cinco datos externos y oculta la selección interna", () => {
    const p = props();
    render(
      <PrestamoRecipientFields {...p} draft={{ ...p.draft, clasePrestamo: "EXTERNO" }} detailed />
    );
    expect(screen.queryByLabelText("Tipo destinatario")).toBeNull();
    const fields = [
      ["Grado", "destinatarioExternoGrado"],
      ["Cédula de identidad", "destinatarioExternoCi"],
      ["Nombre", "destinatarioExternoNombre"],
      ["Apellido", "destinatarioExternoApellido"],
      ["Unidad de destino", "destinatarioExternoUnidadDestino"],
    ];
    for (const [label, field] of fields) {
      fireEvent.change(screen.getByLabelText(label), { target: { value: "Prueba" } });
      expect(p.onChange).toHaveBeenCalledWith(field, "Prueba");
    }
  });

  it("mantiene pendiente sin destinatario y bloquea campos durante el guardado", () => {
    const p = props();
    const { rerender } = render(
      <PrestamoRecipientFields {...p} draft={{ ...p.draft, clasePrestamo: "PENDIENTE" }} />
    );
    expect(screen.getByText(/se guardará sin destinatario/)).toBeTruthy();
    expect(screen.queryByLabelText("Tipo destinatario")).toBeNull();
    expect(screen.queryByLabelText("Grado")).toBeNull();
    expect(screen.getAllByRole("searchbox")).toHaveLength(1);
    rerender(
      <PrestamoRecipientFields {...p} draft={{ ...p.draft, clasePrestamo: "EXTERNO" }} saving />
    );
    for (const control of screen.getAllByRole("textbox")) {
      expect((control as HTMLInputElement).disabled).toBe(true);
    }
    expect((screen.getByRole("combobox") as HTMLSelectElement).disabled).toBe(true);
    expect((screen.getByRole("searchbox") as HTMLInputElement).disabled).toBe(true);
  });
});
