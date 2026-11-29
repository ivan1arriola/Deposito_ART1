// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PrestamoSubmitActions } from "@/app/components/views/prestamos/PrestamoSubmitActions";

afterEach(cleanup);

describe("PrestamoSubmitActions", () => {
  it("conserva las dos acciones independientes", () => {
    const onSave = vi.fn();
    const onSaveAndPrint = vi.fn();
    const props = { saving: false, onSave, onSaveAndPrint };
    render(<PrestamoSubmitActions {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "Solo guardar" }));
    expect(onSave).toHaveBeenCalledOnce();
    expect(onSaveAndPrint).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Guardar e imprimir" }));
    expect(onSaveAndPrint).toHaveBeenCalledOnce();
    expect(onSave).toHaveBeenCalledOnce();
  });

  it("bloquea ambas acciones durante el guardado y muestra el estado", () => {
    const onSave = vi.fn();
    const onSaveAndPrint = vi.fn();
    render(<PrestamoSubmitActions saving onSave={onSave} onSaveAndPrint={onSaveAndPrint} />);
    expect(screen.getByText("Guardando...")).toBeTruthy();
    for (const button of screen.getAllByRole("button")) {
      expect((button as HTMLButtonElement).disabled).toBe(true);
      fireEvent.click(button);
    }
    expect(onSave).not.toHaveBeenCalled();
    expect(onSaveAndPrint).not.toHaveBeenCalled();
  });
});
