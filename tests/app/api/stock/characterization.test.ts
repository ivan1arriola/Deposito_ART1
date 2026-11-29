import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextResponse } from "next/server";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  findMany: vi.fn(),
  queryRaw: vi.fn(),
  compatibility: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({ authorizeRequest: mocks.authorize }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    equipo: { findMany: mocks.findMany },
    stockOperacion: {},
    stockOperacionEquipo: {},
    movimiento: {},
    movimientoEquipo: {},
    prestamoActivo: {},
    prestamoHistorial: {},
    $queryRaw: mocks.queryRaw,
  },
}));
vi.mock("@/lib/movimiento-destinatario-recinto-compat", () => ({
  ensureMovimientoDestinatarioRecintoCompatibility: mocks.compatibility,
}));
vi.mock("@/lib/notify-admins", () => ({ notifyAdminOnMovement: vi.fn() }));

import { GET } from "@/app/api/stock/route";
import { buildListadoEquiposUnidadModel } from "@/lib/listado-equipos-unidad-data";

const equipos = [
  {
    equipoId: 1n,
    nombre: "Equipo A",
    tipoEquipoId: null,
    tipoEquipo: null,
    ordenPdf: 1,
    existenciaSie: 99,
    activo: true,
  },
  {
    equipoId: 2n,
    nombre: "Equipo B",
    tipoEquipoId: null,
    tipoEquipo: null,
    ordenPdf: 2,
    existenciaSie: 0,
    activo: false,
  },
  {
    equipoId: 3n,
    nombre: "Equipo C",
    tipoEquipoId: null,
    tipoEquipo: null,
    ordenPdf: 3,
    existenciaSie: 4,
    activo: true,
  },
];

const request = () =>
  new Request("http://localhost/api/stock?includeHistorial=0&includePrestamos=0");

describe("caracterización del contrato de inventario", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.authorize.mockResolvedValue({ ok: true });
    mocks.compatibility.mockResolvedValue(undefined);
    mocks.findMany.mockResolvedValue(equipos);
  });

  it("conserva categorías, saldos negativos, alias y concordancia con impresión", async () => {
    mocks.queryRaw
      .mockResolvedValueOnce([{ equipoId: 1n, total: 30n }])
      .mockResolvedValueOnce([
        { equipoId: 1n, total: 10n },
        { equipoId: 2n, total: 5n },
      ])
      .mockResolvedValueOnce([{ equipoId: 1n, total: 7n }])
      .mockResolvedValueOnce([{ equipoId: 1n, total: 3n }]);

    const response = await GET(request());
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.historial).toEqual([]);
    expect(data.prestamos).toEqual([]);
    expect(data.resumen).toHaveLength(3);
    expect(data.resumen[0]).toMatchObject({
      equipoId: "1",
      stockUnidad: 30,
      stockSubalternos: 10,
      stockAsignacion: 7,
      stockPrestamo: 3,
      stockDeposito: 10,
      existenciaSie: 99,
      stockPersonal: 10,
      stockTotal: 30,
      stockActual: 10,
      apareceEnHoja: true,
    });
    expect(data.resumen[1]).toMatchObject({
      equipoId: "2",
      stockDeposito: -5,
      stockActual: -5,
      apareceEnHoja: false,
    });
    expect(data.resumen[2]).toMatchObject({
      equipoId: "3",
      stockUnidad: 0,
      stockSubalternos: 0,
      stockAsignacion: 0,
      stockPrestamo: 0,
      stockDeposito: 0,
      existenciaSie: 4,
    });

    const print = buildListadoEquiposUnidadModel(
      equipos,
      {
        unidadByItem: new Map([["1", 30]]),
        personalByItem: new Map([
          ["1", 10],
          ["2", 5],
        ]),
        asignacionByItem: new Map([["1", 7]]),
        prestamoByItem: new Map([["1", 3]]),
      },
      false
    );

    for (const [index, row] of print.resumen.entries()) {
      expect(data.resumen[index]).toMatchObject(row);
      expect(
        row.stockSubalternos + row.stockAsignacion + row.stockPrestamo + row.stockDeposito
      ).toBe(row.stockUnidad);
    }
    expect(print.totals).toEqual({
      totalSubalternos: 15,
      totalAsignacion: 7,
      totalPrestamo: 3,
      totalDeposito: 5,
      totalUnidad: 30,
    });
  });

  it.each([401, 403])(
    "rechaza solicitudes con estado %i antes de consultar datos",
    async (status) => {
      mocks.authorize.mockResolvedValue({
        ok: false,
        response: NextResponse.json({ error: "Acceso denegado" }, { status }),
      });

      const response = await GET(request());
      expect(response.status).toBe(status);
      expect(mocks.authorize).toHaveBeenCalledWith(expect.any(Request), "read_data");
      expect(mocks.findMany).not.toHaveBeenCalled();
      expect(mocks.queryRaw).not.toHaveBeenCalled();
      expect(mocks.compatibility).not.toHaveBeenCalled();
    }
  );
});
