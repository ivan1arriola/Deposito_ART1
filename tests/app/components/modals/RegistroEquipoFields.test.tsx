// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RegistroEquipoFields } from "@/app/components/modals/RegistroEquipoFields";

afterEach(cleanup);

const catalog = [
  { equipoId: "z", nombre: "Zeta", activo: true },
  { equipoId: "a", nombre: "Alfa", activo: true },
  { equipoId: "b", nombre: "Beta", activo: false },
  { equipoId: "c", nombre: "Celta", activo: false },
];
const items = [
  { equipoId: "b", cantidad: "2" },
  { equipoId: "z", cantidad: "1" },
];

function optionValues(index: number) {
  return within(screen.getByRole("combobox", { name: `Equipo ${index}` }))
    .getAllByRole("option")
    .map((option) => (option as HTMLOptionElement).value);
}

describe("RegistroEquipoFields", () => {
  it("ordena opciones, conserva el equipo inactivo seleccionado y excluye duplicados", () => {
    render(
      <RegistroEquipoFields
        items={items}
        catalog={catalog}
        includeInactiveItems={false}
        saving={false}
        onItemChange={vi.fn()}
        onRemoveEquipo={vi.fn()}
      />
    );
    expect(optionValues(1)).toEqual(["", "a", "b"]);
    expect(optionValues(2)).toEqual(["", "a", "z"]);
    expect(screen.getByRole("option", { name: "Beta (fuera de hoja)" })).toBeTruthy();
    expect(catalog.map((item) => item.equipoId)).toEqual(["z", "a", "b", "c"]);
  });

  it("incluye equipos fuera de hoja cuando corresponde y emite los callbacks originales", () => {
    const onItemChange = vi.fn();
    const onRemoveEquipo = vi.fn();
    render(
      <RegistroEquipoFields
        items={items}
        catalog={catalog}
        includeInactiveItems
        saving={false}
        onItemChange={onItemChange}
        onRemoveEquipo={onRemoveEquipo}
      />
    );
    expect(optionValues(1)).toEqual(["", "a", "b", "c"]);
    fireEvent.change(screen.getByRole("combobox", { name: "Equipo 1" }), {
      target: { value: "a" },
    });
    fireEvent.change(screen.getByRole("spinbutton", { name: "Cantidad del equipo 2" }), {
      target: { value: "3" },
    });
    fireEvent.click(screen.getAllByRole("button", { name: "Quitar" })[1]);
    expect(onItemChange.mock.calls).toEqual([
      [0, "equipoId", "a"],
      [1, "cantidad", "3"],
    ]);
    expect(onRemoveEquipo).toHaveBeenCalledWith(1);
  });

  it("protege el último equipo y deshabilita los controles al guardar", () => {
    const props = {
      catalog,
      includeInactiveItems: false,
      onItemChange: vi.fn(),
      onRemoveEquipo: vi.fn(),
    };
    const { rerender } = render(
      <RegistroEquipoFields {...props} items={[items[0]]} saving={false} />
    );
    const removeButton = screen.getByRole("button", { name: "Quitar" }) as HTMLButtonElement;
    expect(removeButton.disabled).toBe(true);
    rerender(<RegistroEquipoFields {...props} items={items} saving />);
    for (const element of screen.getAllByRole("combobox")) {
      expect((element as HTMLSelectElement).disabled).toBe(true);
    }
    for (const element of screen.getAllByRole("spinbutton")) {
      expect((element as HTMLInputElement).disabled).toBe(true);
    }
    for (const element of screen.getAllByRole("button", { name: "Quitar" })) {
      expect((element as HTMLButtonElement).disabled).toBe(true);
    }
  });
});
