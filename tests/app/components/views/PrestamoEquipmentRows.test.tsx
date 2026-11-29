// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PrestamoEquipmentRows } from "@/app/components/views/prestamos/PrestamoEquipmentRows";
import type { Equipo } from "@/types/entities";
import type { PrestamoDraftEquipo } from "@/types/forms";

afterEach(cleanup);

const catalog = [
  { equipoId: "b", nombre: "Bota", tipoLabel: "Vestuario" },
  { equipoId: "a", nombre: "Casco", tipoLabel: "General" },
  { equipoId: "c", nombre: "Carpa" },
] as Equipo[];
const items: PrestamoDraftEquipo[] = [
  { equipoId: "a", cantidad: "2", estadoEntrega: "BUENO", comentarioEntrega: "" },
  { equipoId: "b", cantidad: "1", estadoEntrega: "NUEVO", comentarioEntrega: "" },
];

function props() {
  return { catalog, items, saving: false, onItemChange: vi.fn(), onRemove: vi.fn() };
}

describe("PrestamoEquipmentRows", () => {
  it("conserva orden del catálogo, selección actual y exclusión de duplicados", () => {
    render(<PrestamoEquipmentRows {...props()} showTypeLabel />);
    const [first, second] = screen.getAllByLabelText("Equipo");
    expect(within(first).queryByRole("option", { name: /Bota/ })).toBeNull();
    expect(within(second).queryByRole("option", { name: "Casco" })).toBeNull();
    expect(within(second).getByRole("option", { name: "Bota (Vestuario)" })).toBeTruthy();
    const optionLabels = within(first)
      .getAllByRole("option")
      .map((option) => option.textContent);
    expect(optionLabels).toEqual(["Seleccionar equipo", "Casco", "Carpa"]);
    expect((first as HTMLSelectElement).value).toBe("a");
  });

  it("emite el índice, campo y valor de cada control y permite quitar filas", () => {
    const p = props();
    render(<PrestamoEquipmentRows {...p} />);
    fireEvent.change(screen.getAllByLabelText("Equipo")[1], { target: { value: "c" } });
    fireEvent.change(screen.getAllByLabelText("Cantidad")[1], { target: { value: "5" } });
    fireEvent.change(screen.getAllByLabelText("Estado")[1], { target: { value: "REGULAR" } });
    fireEvent.change(screen.getAllByLabelText("Comentario")[1], { target: { value: "Detalle" } });
    fireEvent.click(screen.getAllByRole("button", { name: "Quitar" })[1]);
    expect(p.onItemChange.mock.calls).toEqual([
      [1, "equipoId", "c"],
      [1, "cantidad", "5"],
      [1, "estadoEntrega", "REGULAR"],
      [1, "comentarioEntrega", "Detalle"],
    ]);
    expect(p.onRemove).toHaveBeenCalledWith(1);
  });

  it("protege la última fila y bloquea controles al guardar", () => {
    const p = props();
    const { rerender } = render(<PrestamoEquipmentRows {...p} items={[items[0]]} />);
    const remove = screen.getByRole("button", { name: "Quitar" }) as HTMLButtonElement;
    expect(remove.disabled).toBe(true);
    rerender(<PrestamoEquipmentRows {...p} saving />);
    for (const control of screen.getAllByRole("combobox")) {
      expect((control as HTMLSelectElement).disabled).toBe(true);
    }
    for (const control of screen.getAllByRole("spinbutton")) {
      expect((control as HTMLInputElement).disabled).toBe(true);
    }
    for (const control of screen.getAllByRole("textbox")) {
      expect((control as HTMLInputElement).disabled).toBe(true);
    }
    for (const control of screen.getAllByRole("button")) {
      expect((control as HTMLButtonElement).disabled).toBe(true);
    }
  });
});
