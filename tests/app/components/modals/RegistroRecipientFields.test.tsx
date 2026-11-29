// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RegistroRecintoFields } from "@/app/components/modals/RegistroRecintoFields";
import { RegistroExternoFields } from "@/app/components/modals/RegistroExternoFields";

afterEach(cleanup);

function identityProps() {
  return {
    grado: "Grado",
    ci: "1234567-8",
    nombres: "Nombre",
    apellidos: "Apellido",
    saving: false,
    onGradoChange: vi.fn(),
    onCiChange: vi.fn(),
    onNombresChange: vi.fn(),
    onApellidosChange: vi.fn(),
  };
}

describe("Campos de destinatarios de movimientos", () => {
  it("mantiene la clase y el nombre del recinto y los datos opcionales del responsable", () => {
    const identity = identityProps();
    const onClaseChange = vi.fn();
    const onNombreChange = vi.fn();
    render(
      <RegistroRecintoFields
        {...identity}
        clase="INTERNO"
        nombre="Recinto"
        onClaseChange={onClaseChange}
        onNombreChange={onNombreChange}
      />
    );
    const clase = screen.getByLabelText("Clase de recinto") as HTMLSelectElement;
    expect(clase.value).toBe("INTERNO");
    fireEvent.change(clase, { target: { value: "EXTERNO" } });
    fireEvent.change(screen.getByLabelText("Nombre del recinto"), { target: { value: "Otro" } });
    fireEvent.change(screen.getByLabelText("CI (opcional)"), { target: { value: "1.234.567-8" } });
    expect(onClaseChange).toHaveBeenCalledWith("EXTERNO");
    expect(onNombreChange).toHaveBeenCalledWith("Otro");
    expect(identity.onCiChange).toHaveBeenCalledWith("1.234.567-8");
  });

  it("conserva la identidad y unidad de destino de un destinatario externo", () => {
    const identity = identityProps();
    const onUnidadChange = vi.fn();
    render(<RegistroExternoFields {...identity} unidad="Unidad" onUnidadChange={onUnidadChange} />);
    fireEvent.change(screen.getByLabelText("Grado"), { target: { value: "Otro grado" } });
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Otro nombre" } });
    fireEvent.change(screen.getByLabelText("Apellido"), { target: { value: "Otro apellido" } });
    fireEvent.change(screen.getByLabelText("Unidad de destino"), { target: { value: "Destino" } });
    expect(identity.onGradoChange).toHaveBeenCalledWith("Otro grado");
    expect(identity.onNombresChange).toHaveBeenCalledWith("Otro nombre");
    expect(identity.onApellidosChange).toHaveBeenCalledWith("Otro apellido");
    expect(onUnidadChange).toHaveBeenCalledWith("Destino");
  });

  it("deshabilita los campos de ambos destinatarios durante el guardado", () => {
    const identity = { ...identityProps(), saving: true };
    const { rerender } = render(
      <RegistroRecintoFields
        {...identity}
        clase="INTERNO"
        nombre="Recinto"
        onClaseChange={vi.fn()}
        onNombreChange={vi.fn()}
      />
    );
    expect((screen.getByRole("combobox") as HTMLSelectElement).disabled).toBe(true);
    for (const field of screen.getAllByRole("textbox")) {
      expect((field as HTMLInputElement).disabled).toBe(true);
    }
    rerender(<RegistroExternoFields {...identity} unidad="" onUnidadChange={vi.fn()} />);
    for (const field of screen.getAllByRole("textbox")) {
      expect((field as HTMLInputElement).disabled).toBe(true);
    }
  });
});
