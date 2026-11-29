// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MergeEquipoModal } from "@/app/components/modals/MergeEquipoModal";
import { PersonalObservacionModal } from "@/app/components/modals/PersonalObservacionModal";

afterEach(cleanup);

describe("MergeEquipoModal", () => {
  const options = [
    { equipoId: "2", nombre: "Zeta" },
    { equipoId: "1", nombre: "Alfa" },
  ];

  it("conserva orden, selección, confirmación y requisitos de envío", () => {
    const onTargetChange = vi.fn();
    const onSubmit = vi.fn();
    const props = {
      isOpen: true,
      sourceName: "Origen",
      targetOptions: options,
      saving: false,
      onTargetChange,
      onSubmit,
      onClose: vi.fn(),
    };
    const { rerender } = render(<MergeEquipoModal {...props} targetEquipoId="" />);
    const select = screen.getByLabelText("Equipo destino");
    const labels = within(select)
      .getAllByRole("option")
      .map((option) => option.textContent);
    expect(labels).toEqual(["Seleccionar equipo destino", "Alfa", "Zeta"]);
    fireEvent.click(screen.getByRole("button", { name: "Reasignar y eliminar" }));
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.change(select, { target: { value: "1" } });
    expect(onTargetChange).toHaveBeenCalledWith("1");
    rerender(<MergeEquipoModal {...props} targetEquipoId="1" />);
    fireEvent.click(screen.getByRole("button", { name: "Reasignar y eliminar" }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("bloquea el cierre y el envío durante la reasignación", () => {
    const onClose = vi.fn();
    const onSubmit = vi.fn();
    render(
      <MergeEquipoModal
        isOpen
        sourceName="Origen"
        targetEquipoId="1"
        targetOptions={options}
        saving
        onTargetChange={vi.fn()}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    );
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.click(screen.getByRole("button", { name: "Reasignando..." }));
    expect(onClose).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("PersonalObservacionModal", () => {
  it("conserva edición, guardado y cierre explícito", () => {
    const onTextChange = vi.fn();
    const onSubmit = vi.fn();
    const onClose = vi.fn();
    render(
      <PersonalObservacionModal
        draft={{
          ci: "12345678",
          nombre: "Persona de prueba",
          observacionId: null,
          fecha: "29/11/2026",
          texto: "",
          observaciones: [],
          loading: false,
          error: null,
        }}
        saving={false}
        maxFechaIngreso="29/11/2026"
        onClose={onClose}
        onReset={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onDateChange={vi.fn()}
        onTextChange={onTextChange}
        onSubmit={onSubmit}
      />
    );
    expect(screen.getByRole("dialog", { name: "Registrar Observación" })).toBeTruthy();
    const observation = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Observación" });
    expect(observation.rows).toBe(7);
    fireEvent.change(observation, {
      target: { value: "Observación de prueba" },
    });
    expect(onTextChange).toHaveBeenCalledWith("Observación de prueba");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Guardar observación" }));
    expect(onSubmit).toHaveBeenCalledOnce();
    fireEvent.click(screen.getAllByRole("button", { name: "Cerrar" })[0]);
    expect(onClose).toHaveBeenCalledOnce();
  });
});
