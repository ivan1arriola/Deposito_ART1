// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TallasResumenView } from "@/app/components/views/TallasResumenView";
import type { Personal } from "@/types/entities";

afterEach(cleanup);

const personal: Personal[] = [
  {
    ci: "prueba-talles",
    apellido1: "Prueba",
    apellido2: null,
    nombre1: "Persona",
    nombre2: null,
    telefonoContacto: null,
    esReingreso: false,
    fechaIngreso: null,
    fechaIngresoOriginal: null,
    rangoId: 1,
    bateriaId: null,
    rango: { rangoId: 1, abreviacion: "Prueba", nombreCompleto: "Prueba", orden: 1 },
    bateria: null,
    tallas: [],
  },
];
const props = { personal, baterias: [], oficialesSuboficiales: [] };
const unidad = /Resumen de talles de subalternos \(unidad\)/;
const bateria = /Resumen de talles de subalternos por bateria/;
const oficiales = /Resumen de talles de oficiales y suboficiales/;
const warning = /Datos incompletos/;

function getButton(name: RegExp) {
  return screen.getByRole("button", { name });
}

function expectExpanded(name: RegExp, expanded: boolean) {
  expect(getButton(name).getAttribute("aria-expanded")).toBe(String(expanded));
}

describe("TallasResumenView", () => {
  it("reinicia solo los acordeones al cambiar de subvista y conserva el aviso abierto", () => {
    const { rerender } = render(<TallasResumenView {...props} />);
    expectExpanded(unidad, false);
    expectExpanded(bateria, false);
    expectExpanded(oficiales, false);
    fireEvent.click(getButton(bateria));
    expectExpanded(bateria, true);
    expectExpanded(unidad, false);
    fireEvent.click(getButton(warning));
    expectExpanded(warning, true);
    expect(screen.getByText("Advertencia de talles")).toBeTruthy();

    rerender(<TallasResumenView {...props} subView="subalternos_unidad" />);
    expectExpanded(unidad, true);
    expect(screen.queryByRole("button", { name: bateria })).toBeNull();
    fireEvent.click(getButton(unidad));
    rerender(
      <TallasResumenView {...props} personal={[...personal]} subView="subalternos_unidad" />
    );
    expectExpanded(unidad, false);

    rerender(<TallasResumenView {...props} subView="subalternos_bateria" />);
    expectExpanded(bateria, true);
    fireEvent.click(getButton(bateria));
    expectExpanded(bateria, false);

    rerender(<TallasResumenView {...props} subView="oficiales_suboficiales" />);
    expectExpanded(oficiales, true);

    rerender(<TallasResumenView {...props} />);
    expectExpanded(unidad, false);
    expectExpanded(bateria, false);
    expectExpanded(oficiales, false);
    expectExpanded(warning, true);
    expect(screen.getByText("Advertencia de talles")).toBeTruthy();
  });
});
