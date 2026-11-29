// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RegistroEditorActions } from "@/app/components/modals/RegistroEditorActions";

afterEach(cleanup);

function props() {
  return {
    saving: false,
    isRectificacion: false,
    canPrintReceipt: true,
    onAddItem: vi.fn(),
    onSubmit: vi.fn(),
    onSubmitAndPrint: vi.fn(),
  };
}

describe("RegistroEditorActions", () => {
  it("conserva los tres callbacks de las acciones", () => {
    const p = props();
    render(<RegistroEditorActions {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "Equipo" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar movimiento" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar e imprimir recibo" }));
    expect(p.onAddItem).toHaveBeenCalledOnce();
    expect(p.onSubmit).toHaveBeenCalledOnce();
    expect(p.onSubmitAndPrint).toHaveBeenCalledOnce();
  });

  it("oculta impresión cuando no corresponde y distingue la rectificación", () => {
    render(<RegistroEditorActions {...props()} isRectificacion canPrintReceipt={false} />);
    expect(screen.queryByRole("button", { name: "Guardar e imprimir recibo" })).toBeNull();
    expect(screen.getByRole("button", { name: "Guardar rectificación" })).toBeTruthy();
  });

  it("bloquea todas las acciones y mantiene los mensajes durante guardado", () => {
    const p = props();
    const { rerender } = render(<RegistroEditorActions {...p} saving />);
    for (const button of screen.getAllByRole("button")) {
      expect((button as HTMLButtonElement).disabled).toBe(true);
      fireEvent.click(button);
    }
    expect(screen.getByRole("button", { name: "Preparando..." })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Guardando movimiento..." })).toBeTruthy();
    rerender(<RegistroEditorActions {...p} saving isRectificacion />);
    expect(screen.getByRole("button", { name: "Guardando rectificación..." })).toBeTruthy();
    expect(p.onAddItem).not.toHaveBeenCalled();
    expect(p.onSubmit).not.toHaveBeenCalled();
    expect(p.onSubmitAndPrint).not.toHaveBeenCalled();
  });
});
