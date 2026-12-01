// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PrestamoReturnDialog } from "@/app/components/modals/PrestamoReturnDialog";
import { getTodayDateInput } from "@/lib/date-helpers";

afterEach(cleanup);

function props() {
  return {
    reciboNumero: "P-001",
    destinatarioEtiqueta: "Persona de prueba",
    fechaPrestamo: "2026-11-20",
    fechaDevolucion: "",
    maxDate: "29/11/2026",
    saving: false,
    onDateChange: vi.fn(),
    onClose: vi.fn(),
    onSubmit: vi.fn(),
  };
}

describe("PrestamoReturnDialog", () => {
  it("conserva la información y la variante de stock con actuante", () => {
    const p = props();
    const { rerender } = render(<PrestamoReturnDialog {...p} />);
    expect(screen.getByRole("dialog", { name: "Confirmar devolución" })).toBeTruthy();
    expect(screen.getByText("Fecha préstamo: 20/11/2026")).toBeTruthy();
    expect(screen.queryByText(/Por orden de:/)).toBeNull();
    rerender(<PrestamoReturnDialog {...p} actuanteLabel="No registrado" />);
    expect(screen.getByText("Por orden de: No registrado")).toBeTruthy();
  });

  it("conserva normalización, fecha actual y callbacks", () => {
    const p = props();
    render(<PrestamoReturnDialog {...p} />);
    fireEvent.change(screen.getByRole("textbox", { name: /Fecha de devolución/ }), {
      target: { value: "29112026" },
    });
    expect(p.onDateChange).toHaveBeenCalledWith("29/11/2026");
    fireEvent.click(screen.getByRole("button", { name: "Hoy" }));
    expect(p.onDateChange).toHaveBeenLastCalledWith(getTodayDateInput());
    fireEvent.click(screen.getByRole("button", { name: "Confirmar devolución" }));
    expect(p.onSubmit).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(p.onClose).toHaveBeenCalledOnce();
  });

  it("bloquea las acciones durante el guardado", () => {
    const p = props();
    render(<PrestamoReturnDialog {...p} saving />);
    fireEvent.keyDown(document, { key: "Escape" });
    for (const button of screen.getAllByRole("button")) {
      expect((button as HTMLButtonElement).disabled).toBe(true);
      fireEvent.click(button);
    }
    expect((screen.getByRole("textbox") as HTMLInputElement).disabled).toBe(true);
    expect(p.onClose).not.toHaveBeenCalled();
    expect(p.onSubmit).not.toHaveBeenCalled();
    expect(p.onDateChange).not.toHaveBeenCalled();
  });
});
