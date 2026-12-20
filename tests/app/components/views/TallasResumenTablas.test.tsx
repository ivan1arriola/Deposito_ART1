// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TallasResumenView } from "@/app/components/views/TallasResumenView";
import type { Bateria, Personal } from "@/types/entities";

afterEach(cleanup);

const norte: Bateria = { bateriaId: 1, nombre: "Grupo Norte", orden: 1 };
const sur: Bateria = { bateriaId: 2, nombre: "Grupo Sur", orden: 2 };

function persona(ci: string, bateria: Bateria | null, parka?: string): Personal {
  return {
    ci,
    apellido1: "Sintética",
    apellido2: null,
    nombre1: "Persona",
    nombre2: null,
    telefonoContacto: null,
    esReingreso: false,
    fechaIngreso: null,
    fechaIngresoOriginal: null,
    rangoId: 1,
    bateriaId: bateria?.bateriaId ?? null,
    rango: { rangoId: 1, abreviacion: "Prueba", nombreCompleto: "Prueba", orden: 1 },
    bateria,
    tallas: parka ? [{ tallaTipo: { nombre: "PARKA" }, tallaValor: parka }] : [],
  };
}

const props = {
  personal: [
    persona("prueba-1", norte, "M"),
    persona("prueba-2", norte, "M"),
    persona("prueba-3", sur, "L"),
    persona("prueba-4", null),
  ],
  baterias: [sur, norte],
  oficialesSuboficiales: [],
};

function tablaParka(): HTMLElement {
  const heading = screen.getByRole("heading", { name: /^Parka$/ });
  const section = heading.closest("article");
  if (!section) throw new Error("No está la tarjeta de Parka");
  return within(section).getByRole("table");
}

function celdas(row: HTMLElement, role: "cell" | "columnheader") {
  return within(row)
    .getAllByRole(role)
    .map((cell) => cell.textContent?.trim());
}

describe("Tablas de talles de vestimenta", () => {
  it("muestra totales por grupo y distingue un dato faltante de una combinación sin casos", () => {
    render(<TallasResumenView {...props} subView="subalternos_bateria" />);
    const [cabecera, ...filas] = within(tablaParka()).getAllByRole("row");
    expect(celdas(cabecera, "columnheader")).toEqual(["Bateria", "Total", "L", "M", "Sin dato"]);
    expect(filas.map((fila) => celdas(fila, "cell"))).toEqual([
      ["Grupo Norte", "2", "-", "2", "-"],
      ["Grupo Sur", "1", "1", "-", "-"],
      ["Sin bateria", "1", "-", "-", "1"],
    ]);
  });

  it("muestra una fila por talla y cuenta los datos faltantes en el resumen de toda la unidad", () => {
    render(<TallasResumenView {...props} subView="subalternos_unidad" />);
    const [cabecera, ...filas] = within(tablaParka()).getAllByRole("row");
    expect(celdas(cabecera, "columnheader")).toEqual(["Talla", "Cantidad"]);
    expect(filas.map((fila) => celdas(fila, "cell"))).toEqual([
      ["L", "1"],
      ["M", "2"],
      ["Sin dato", "1"],
    ]);
  });

  it("conserva la fila de un grupo vacío cuando otros grupos sí tienen talles", () => {
    render(
      <TallasResumenView
        {...props}
        baterias={[...props.baterias, { bateriaId: 3, nombre: "Grupo Vacío", orden: 3 }]}
        subView="subalternos_bateria"
      />
    );
    const filaVacia = within(tablaParka()).getByRole("row", { name: /Grupo Vacío/ });
    expect(celdas(filaVacia, "cell")).toEqual(["Grupo Vacío", "0", "-", "-", "-"]);
  });

  it("no agrega columna de total cuando solo hay un grupo", () => {
    render(
      <TallasResumenView
        {...props}
        personal={[persona("prueba-5", null, "M")]}
        baterias={[]}
        subView="subalternos_bateria"
      />
    );
    const [cabecera, fila] = within(tablaParka()).getAllByRole("row");
    expect(celdas(cabecera, "columnheader")).toEqual(["Unidad", "M"]);
    expect(celdas(fila, "cell")).toEqual(["Sin bateria", "1"]);
  });

  it.each(["subalternos_unidad", "subalternos_bateria"] as const)(
    "muestra el estado vacío sin fabricar tablas en %s",
    (subView) => {
      render(<TallasResumenView {...props} personal={[]} subView={subView} />);
      const heading = screen.getByRole("heading", { name: /^Parka$/ });
      const section = heading.closest("article");
      if (!section) throw new Error("No está la tarjeta de Parka");
      expect(within(section).getByText("No hay datos para esta prenda")).toBeTruthy();
      expect(within(section).queryByRole("table")).toBeNull();
    }
  );
});
