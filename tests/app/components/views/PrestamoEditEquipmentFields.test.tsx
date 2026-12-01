// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PrestamoEditEquipmentFields } from "@/app/components/views/prestamos/PrestamoEditEquipmentFields";
import type { PrestamoEditEquipmentDraft } from "@/app/components/views/prestamos/PrestamoEditEquipmentDraft";

afterEach(cleanup);

const items: PrestamoEditEquipmentDraft[] = [
  {
    equipoId: "a",
    nombre: "Casco",
    cantidad: "2",
    estadoEntrega: "BUENO",
    comentarioEntrega: "",
    estadoDevolucion: "REGULAR",
    comentarioDevolucion: "",
  },
  {
    equipoId: "b",
    nombre: "Carpa",
    cantidad: "1",
    estadoEntrega: "NUEVO",
    comentarioEntrega: "",
    estadoDevolucion: "BUENO",
    comentarioDevolucion: "",
  },
];

describe("PrestamoEditEquipmentFields", () => {
  it("conserva equipos fijos y permite editar cantidad y entrega por índice", () => {
    const onChange = vi.fn();
    render(
      <PrestamoEditEquipmentFields
        items={items}
        returned={false}
        saving={false}
        onChange={onChange}
      />
    );
    const carpa = within(screen.getByRole("group", { name: "Carpa" }));
    fireEvent.change(carpa.getByLabelText("Cantidad"), { target: { value: "3" } });
    fireEvent.change(carpa.getByLabelText("Estado de entrega"), {
      target: { value: "REGULAR" },
    });
    fireEvent.change(carpa.getByLabelText("Comentario de entrega"), {
      target: { value: "Detalle" },
    });
    expect(onChange.mock.calls).toEqual([
      [1, { cantidad: "3" }],
      [1, { estadoEntrega: "REGULAR" }],
      [1, { comentarioEntrega: "Detalle" }],
    ]);
    expect(screen.queryByLabelText("Estado de devolución")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("muestra y modifica devolución exclusivamente para préstamos devueltos", () => {
    const onChange = vi.fn();
    render(
      <PrestamoEditEquipmentFields items={items} returned saving={false} onChange={onChange} />
    );
    const casco = within(screen.getByRole("group", { name: "Casco" }));
    fireEvent.change(casco.getByLabelText("Estado de devolución"), {
      target: { value: "MALO" },
    });
    fireEvent.change(casco.getByLabelText("Comentario de devolución"), {
      target: { value: "Devuelto" },
    });
    expect(onChange.mock.calls).toEqual([
      [0, { estadoDevolucion: "MALO" }],
      [0, { comentarioDevolucion: "Devuelto" }],
    ]);
  });

  it("bloquea todos los campos al guardar", () => {
    render(<PrestamoEditEquipmentFields items={items} returned saving onChange={vi.fn()} />);
    for (const role of ["spinbutton", "combobox", "textbox"]) {
      for (const control of screen.getAllByRole(role)) {
        expect((control as HTMLInputElement | HTMLSelectElement).disabled).toBe(true);
      }
    }
  });
});
