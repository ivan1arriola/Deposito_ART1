// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EquiposConfigView } from "@/app/components/views/config/EquiposConfigView";
import { buildEquiposTipoSections } from "@/app/components/views/config/buildEquiposTipoSections";
import type { Equipo, EquipoTipo } from "@/types/entities";

afterEach(cleanup);

const tiposEquipo: EquipoTipo[] = [
  { tipoEquipoId: null, clave: "GENERAL", nombre: "General", orden: 0, esGeneral: true },
  { tipoEquipoId: 2, clave: "TEST", nombre: "Radios", orden: 1, esGeneral: false },
];
const equipo = (equipoId: string, nombre: string, tipo: string, activo = true): Equipo => ({
  equipoId,
  nombre,
  tipo,
  activo,
  ordenPdf: 0,
  existenciaSie: 0,
});
const zeta = equipo("1", "Zeta", "GENERAL");
const alfa = equipo("2", "Alfa", "GENERAL");
const oculto = equipo("3", "Oculto", "TEST", false);

function setup(overrides: Record<string, unknown> = {}) {
  const props = {
    canWrite: true,
    equipos: [zeta, alfa, oculto],
    tiposEquipo,
    equiposActivosEnPantalla: [zeta, alfa],
    equiposInactivos: [oculto],
    equiposInactivosEnPantalla: [oculto],
    hasEquipoOrderDraftChanges: false,
    hasEquipoInactivoOrderDraftChanges: false,
    onNavigateView: vi.fn(),
    onSaveEquipoOrder: vi.fn(),
    onResetEquipoOrderDraft: vi.fn(),
    onSaveEquipoInactivoOrder: vi.fn(),
    onResetEquipoInactivoOrderDraft: vi.fn(),
    renderEquipoCard: vi.fn((e: Equipo) => <div key={e.equipoId}>{`card ${e.nombre}`}</div>),
    ...overrides,
  };
  render(<EquiposConfigView {...props} />);
  return props;
}

describe("Catálogo de equipos", () => {
  it("agrupa por tipo y ordena alfabéticamente", () => {
    const sections = buildEquiposTipoSections({
      tiposEquipo,
      equipos: [zeta, alfa, oculto],
      activos: [zeta, alfa],
      inactivos: [oculto],
    });
    expect(sections[0].alphabeticItems.map((e) => e.nombre)).toEqual(["Alfa", "Zeta"]);
    expect(sections[0].activeOrderById.get("2")).toBe(1);
    expect(sections[1].inactiveItems).toEqual([oculto]);
    expect(sections[1].label).toBe("Radios");
  });

  it("muestra por defecto la vista por estado con vacíos y navega a tipos", () => {
    const props = setup();
    expect(screen.getByText("2 equipos visibles")).toBeTruthy();
    expect(screen.getByText("1 equipos fuera de hoja")).toBeTruthy();
    expect(screen.getByText("Ningún equipo activo en esta categoría.")).toBeTruthy();
    expect(screen.getByText("Generales (Ocultos)")).toBeTruthy();
    expect(screen.getByText("Ningún equipo oculto en esta categoría.")).toBeTruthy();
    expect(props.renderEquipoCard).toHaveBeenCalledWith(
      oculto,
      expect.objectContaining({ reorderableInInactiveList: true, orderGroupType: "TEST" })
    );
    expect(screen.queryByText(/sólo lectura/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Categorías y Tipos" }));
    expect(props.onNavigateView).toHaveBeenCalledWith("tipos_equipo");
  });

  it("alterna a la vista alfabética", () => {
    const props = setup({ equipos: [zeta, alfa] });
    fireEvent.click(screen.getByRole("button", { name: "Vista Alfabética (A-Z)" }));
    expect(screen.getByText("Equipos Generales")).toBeTruthy();
    expect(screen.getByText("Sin equipos registrados")).toBeTruthy();
    expect(screen.getByText("Todos los equipos organizados por nombre.")).toBeTruthy();
    const nombres = (props.renderEquipoCard as ReturnType<typeof vi.fn>).mock.calls
      .slice(-2)
      .map((call) => (call[0] as Equipo).nombre);
    expect(nombres).toEqual(["Alfa", "Zeta"]);
  });

  it("avisa el modo de solo lectura", () => {
    setup({ canWrite: false });
    expect(screen.getByText(/Modo de sólo lectura/)).toBeTruthy();
  });

  it("guarda y descarta borradores de orden solo si hay cambios y equipos", () => {
    const props = setup({
      hasEquipoOrderDraftChanges: true,
      hasEquipoInactivoOrderDraftChanges: true,
    });
    const deshacer = screen.getAllByRole("button", { name: "Deshacer" });
    expect(deshacer).toHaveLength(2);
    fireEvent.click(deshacer[0]);
    fireEvent.click(deshacer[1]);
    fireEvent.click(screen.getByRole("button", { name: "Guardar Orden" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar Orden Inactivos" }));
    expect(props.onResetEquipoOrderDraft).toHaveBeenCalledOnce();
    expect(props.onResetEquipoInactivoOrderDraft).toHaveBeenCalledOnce();
    expect(props.onSaveEquipoOrder).toHaveBeenCalledOnce();
    expect(props.onSaveEquipoInactivoOrder).toHaveBeenCalledOnce();
  });

  it("oculta acciones de borrador sin equipos en pantalla", () => {
    setup({
      equiposActivosEnPantalla: [],
      equiposInactivosEnPantalla: [],
      hasEquipoOrderDraftChanges: true,
      hasEquipoInactivoOrderDraftChanges: true,
    });
    expect(screen.queryByRole("button", { name: "Deshacer" })).toBeNull();
  });
});
