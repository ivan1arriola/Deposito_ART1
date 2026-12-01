// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { OficialSuboficial, Personal } from "@/types/entities";
import { RegistroPersonalSelector } from "@/app/components/modals/RegistroPersonalSelector";

afterEach(cleanup);

const personal = [
  {
    ci: "12345678",
    apellido1: "Pérez",
    apellido2: null,
    nombre1: "Ana",
    nombre2: null,
    rango: { abreviacion: "Sdo." },
    bateria: { nombre: "Batería Alfa" },
  },
] as Personal[];
const mandos = [
  {
    ci: "87654321",
    apellido: "Gómez",
    nombre: "Luis",
    gradoMando: { abreviacion: "Tte." },
  },
] as OficialSuboficial[];

function props() {
  return {
    personal,
    mandos,
    selectedCis: ["12345678"],
    query: "",
    saving: false,
    onQueryChange: vi.fn(),
    onToggle: vi.fn(),
    onSelectAll: vi.fn(),
    onClear: vi.fn(),
  };
}

describe("RegistroPersonalSelector", () => {
  it("muestra ambos grupos, conserva el orden y emite los callbacks originales", () => {
    const p = props();
    render(<RegistroPersonalSelector {...p} />);
    const checks = screen.getAllByRole("checkbox") as HTMLInputElement[];
    expect(checks).toHaveLength(2);
    expect(checks[0].checked).toBe(true);
    expect(checks[1].checked).toBe(false);
    fireEvent.click(checks[1]);
    fireEvent.click(screen.getByRole("button", { name: "Seleccionar todos" }));
    fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));
    expect(p.onToggle).toHaveBeenCalledWith("87654321");
    expect(p.onSelectAll).toHaveBeenCalledOnce();
    expect(p.onClear).toHaveBeenCalledOnce();
  });

  it("mantiene la búsqueda controlada por nombre, batería y CI", () => {
    const p = props();
    const { rerender } = render(<RegistroPersonalSelector {...p} query="perez" />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    expect(screen.getByText(/Pérez/)).toBeTruthy();
    fireEvent.change(screen.getByRole("textbox", { name: "Buscar destinatarios" }), {
      target: { value: "alfa" },
    });
    expect(p.onQueryChange).toHaveBeenCalledWith("alfa");
    rerender(<RegistroPersonalSelector {...p} query="alfa" />);
    expect(screen.getByText(/Pérez/)).toBeTruthy();
    rerender(<RegistroPersonalSelector {...p} query="87654321" />);
    expect(screen.getByText(/Gómez/)).toBeTruthy();
    rerender(<RegistroPersonalSelector {...p} query="sin coincidencias" />);
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.getByText("No hay personal para el filtro actual.")).toBeTruthy();
  });

  it("bloquea búsqueda y selección mientras guarda", () => {
    render(<RegistroPersonalSelector {...props()} saving />);
    for (const input of screen.getAllByRole("checkbox")) {
      expect((input as HTMLInputElement).disabled).toBe(true);
    }
    for (const button of screen.getAllByRole("button")) {
      expect((button as HTMLButtonElement).disabled).toBe(true);
    }
    expect((screen.getByRole("textbox") as HTMLInputElement).disabled).toBe(true);
  });
});
