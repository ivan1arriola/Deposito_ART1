// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import ListadoAsignacionesPage from "@/app/listado-asignaciones/page";

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma: { movimiento: { findMany } } }));
vi.mock("@/lib/firma-config", () => ({
  TEXTO_ENCARGADO: "Encargado",
  TEXTO_OFICIAL: "Oficial",
  getFirmaConfig: vi.fn(async () => ({
    encargadoRango: "",
    encargadoNombre: "",
    oficialRango: "",
    oficialNombre: "",
  })),
}));
vi.mock("@/app/components/AutoPrintOnLoad", () => ({ AutoPrintOnLoad: () => null }));

afterEach(() => {
  cleanup();
  findMany.mockReset();
});

function movimiento(
  id: number,
  unidadDestino: string,
  recinto: { clase: string; nombre: string } | null = null
) {
  return {
    movimientoId: BigInt(id),
    fecha: new Date("2026-11-27T12:00:00Z"),
    destinatarioRecinto: recinto,
    destinatarioExterno: recinto
      ? null
      : {
          personaExterna: { apellido: "Apellido", nombre: "Responsable", unidadDestino },
        },
    equipos: [{ equipo: { nombre: "Equipo de prueba" }, cantidad: 2 }],
    articulos: [],
    anulado: false,
    observaciones: null,
  };
}

describe("Listado imprimible de asignaciones: clasificación del destino", () => {
  it.each([
    ["Interno a la Unidad - Recinto de prueba A", "INTERNO", "Recinto de prueba A"],
    ["Externo a la Unidad - Entidad de prueba B", "EXTERNO", "Entidad de prueba B"],
    ["Entidad histórica", "EXTERNO", "Entidad histórica"],
  ])(
    "interpreta %s según el destino y no según la relación técnica",
    async (unidad, clase, destino) => {
      findMany.mockResolvedValue([movimiento(1, unidad)]);
      render(await ListadoAsignacionesPage({}));
      const row = screen.getAllByRole("row")[1];
      const cells = within(row).getAllByRole("cell");
      expect(cells[1].textContent).toContain(clase);
      expect(cells[2].textContent).toContain(destino);
    }
  );

  it("conserva recintos explícitos y destinos internos históricos en el mismo listado", async () => {
    findMany.mockResolvedValue([
      movimiento(2, "", { clase: "INTERNO", nombre: "Recinto explícito" }),
      movimiento(1, "Interno a la Unidad - Recinto histórico"),
    ]);
    render(await ListadoAsignacionesPage({}));
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getAllByRole("cell")[1].textContent).toContain("INTERNO");
    expect(within(rows[1]).getAllByRole("cell")[1].textContent).toContain("INTERNO");
    expect(within(rows[1]).getAllByRole("cell")[2].textContent).toContain("Recinto histórico");
    expect(screen.getByText(/Movimientos listados: 2/)).toBeTruthy();
  });
});

describe("Modalidades de impresión", () => {
  it("muestra el estado vacío cuando no hay asignaciones", async () => {
    findMany.mockResolvedValue([]);
    render(await ListadoAsignacionesPage({}));
    expect(screen.getByText("No hay asignaciones registradas para imprimir.")).toBeTruthy();
    expect(screen.getByText(/Movimientos listados: 0/)).toBeTruthy();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("incluye equipos y artículos en el listado completo", async () => {
    findMany.mockResolvedValue([
      {
        ...movimiento(1, "Interno a la Unidad - Recinto mixto"),
        articulos: [
          { articulo: { nombre: "Resma", tipo: "OFICINA" }, cantidad: 2 },
          { articulo: { nombre: "Detergente", tipo: "LIMPIEZA" }, cantidad: 3 },
        ],
      },
    ]);
    render(await ListadoAsignacionesPage({}));
    expect(screen.getByText(/Equipo de prueba/)).toBeTruthy();
    expect(screen.getByText(/Resma/)).toBeTruthy();
    expect(screen.getByText(/Detergente/)).toBeTruthy();
  });

  it("omite artículos y movimientos sin equipos en la variante filtrada", async () => {
    const articulos = [
      { articulo: { nombre: "Resma", tipo: "OFICINA" }, cantidad: 2 },
      { articulo: { nombre: "Detergente", tipo: "LIMPIEZA" }, cantidad: 3 },
    ];
    findMany.mockResolvedValue([
      { ...movimiento(1, "Interno a la Unidad - Recinto mixto"), articulos },
      { ...movimiento(2, "Entidad solo artículos"), equipos: [], articulos },
    ]);
    render(await ListadoAsignacionesPage({ searchParams: Promise.resolve({ soloEquipos: "1" }) }));
    expect(screen.getByText(/Solo equipos/)).toBeTruthy();
    expect(screen.getByText(/Equipo de prueba/)).toBeTruthy();
    expect(screen.queryByText(/Resma/)).toBeNull();
    expect(screen.queryByText(/Detergente/)).toBeNull();
    expect(screen.queryByText(/Entidad solo artículos/)).toBeNull();
    expect(screen.getByText(/Movimientos listados: 1/)).toBeTruthy();
  });
});
