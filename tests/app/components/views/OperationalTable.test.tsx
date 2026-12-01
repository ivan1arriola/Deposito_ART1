// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EquipoResumenView } from "@/app/components/views/EquipoResumenView";
import { OficialesSuboficialesResumenView } from "@/app/components/views/OficialesSuboficialesResumenView";
import type { OficialSuboficial } from "@/types/entities";
import type { EquipoResumenData } from "@/types/views";

afterEach(cleanup);

describe("Tablas operativas", () => {
  it("conserva cantidades, columnas, cabeceras y filtro del resumen de equipos", () => {
    const data: EquipoResumenData = {
      generatedAt: "2026-11-30T10:00:00.000Z",
      equipos: [{ equipoId: "e1", nombre: "Casco" }],
      baterias: [{ key: "a", nombre: "Batería A", orden: 1, totales: [3], totalGeneral: 3 }],
      unidad: { key: "u", nombre: "Unidad", orden: null, totales: [3], totalGeneral: 3 },
    };
    render(<EquipoResumenView data={data} loading={false} error={null} onReload={vi.fn()} />);
    const region = screen.getByRole("region", { name: "Equipo por batería" });
    expect(region.tabIndex).toBe(0);
    expect(region.className).toContain("overflow-auto");
    const table = within(region).getByRole("table", { name: "Equipo por batería" });
    expect(within(table).getByRole("columnheader", { name: "Batería A" })).toBeTruthy();
    expect(within(table).getByRole("rowheader", { name: "Casco" })).toBeTruthy();
    expect(within(table).getAllByRole("cell", { name: "3" })).toHaveLength(2);
    fireEvent.change(screen.getByRole("textbox", { name: "Filtrar equipos" }), {
      target: { value: "sin coincidencias" },
    });
    expect(within(table).queryByRole("rowheader")).toBeNull();
    expect(within(table).getByText(/No se encontraron equipos/)).toBeTruthy();
  });

  it("mantiene resumen por talla y tipo de personal", () => {
    const oficial: OficialSuboficial = {
      ci: "39876541",
      tipo: "OFICIAL",
      nombre1: "Andrés",
      nombre2: null,
      apellido1: "Rodríguez",
      apellido2: null,
      gradoMandoId: 1,
      rangoId: 1,
      nombre: "Andrés",
      apellido: "Rodríguez",
      telefonoContacto: null,
      tallas: [],
      gradoMando: {
        gradoMandoId: 1,
        abreviacion: "Tte.",
        nombreCompleto: "Teniente",
        orden: 1,
      },
    };
    render(
      <OficialesSuboficialesResumenView
        oficialesSuboficiales={[oficial]}
        viewType="OFICIAL"
        loading={false}
        onReload={vi.fn()}
      />
    );
    for (const table of screen.getAllByRole("table")) {
      expect(within(table).getByRole("columnheader", { name: "Oficiales" })).toBeTruthy();
      expect(within(table).getByRole("rowheader", { name: "Sin dato" })).toBeTruthy();
      expect(within(table).getByRole("cell", { name: "1" })).toBeTruthy();
    }
  });
});
