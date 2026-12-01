// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { OperationalDashboardView } from "@/app/components/views/OperationalDashboardView";
import { useOperationalDashboardData } from "@/app/hooks/home/useOperationalDashboardData";
import type { MainView } from "@/types/views";

function DashboardHarness({
  canWrite,
  isAdmin,
  onNavigateView,
  onOpenEntrega,
  onOpenAsignacion,
  onOpenPrestamo,
}: {
  canWrite: boolean;
  isAdmin: boolean;
  onNavigateView: (view: MainView) => void;
  onOpenEntrega: () => void;
  onOpenAsignacion: () => void;
  onOpenPrestamo: () => void;
}) {
  const dashboardData = useOperationalDashboardData("user-1");
  return (
    <OperationalDashboardView
      {...dashboardData}
      canWrite={canWrite}
      isAdmin={isAdmin}
      onNavigateView={onNavigateView}
      onOpenEntrega={onOpenEntrega}
      onOpenAsignacion={onOpenAsignacion}
      onOpenPrestamo={onOpenPrestamo}
    />
  );
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function jsonResponse(payload: unknown, ok = true, status = 200) {
  return Promise.resolve({
    ok,
    status,
    text: async () => JSON.stringify(payload),
  } as Response);
}

describe("OperationalDashboardView (#31)", () => {
  it("deduplica recargas simultáneas del resumen", async () => {
    globalThis.fetch = vi.fn(() =>
      jsonResponse({ resumen: [], historial: [], prestamos: [], rows: [] })
    ) as unknown as typeof fetch;

    const { result } = renderHook(() => useOperationalDashboardData("user-1"));
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalledTimes(2));

    await act(async () => {
      await Promise.all([result.current.reloadSummary(), result.current.reloadSummary()]);
    });

    expect(globalThis.fetch).toHaveBeenCalledTimes(4);
  });

  it("no entrega datos del dashboard de una sesión a otra", async () => {
    globalThis.fetch = vi.fn(() =>
      jsonResponse({ resumen: [], historial: [], prestamos: [], rows: [] })
    ) as unknown as typeof fetch;

    const { result, rerender } = renderHook(
      ({ sessionKey }: { sessionKey: string | null }) => useOperationalDashboardData(sessionKey),
      { initialProps: { sessionKey: "user-1" } }
    );
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(result.current.stockData).not.toBeNull());

    rerender({ sessionKey: "user-2" });
    expect(result.current.stockData).toBeNull();
    expect(result.current.recintosRows).toEqual([]);
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalledTimes(4));
  });

  it("renderiza métricas operativas, acciones según permisos y actividad reciente", async () => {
    globalThis.fetch = vi.fn((url: string) => {
      if (url === "/api/stock") {
        return jsonResponse({
          generatedAt: "2026-11-27T11:00:00Z",
          resumen: [
            {
              equipoId: "1",
              nombre: "Casco",
              tipo: "GENERAL",
              ordenPdf: 1,
              apareceEnHoja: true,
              existenciaSie: 10,
              stockSubalternos: 2,
              stockAsignacion: 1,
              stockPrestamo: 1,
              stockDeposito: -1,
              stockUnidad: 9,
              stockPersonal: 2,
              stockTotal: 9,
              stockActual: -1,
            },
          ],
          historial: [
            {
              id: "10",
              fecha: "2026-11-27",
              tipo: "ENTREGA",
              persona: "Sdo. López",
              totalUnidades: 2,
              comentarios: null,
              equipos: [],
            },
          ],
          prestamos: [
            {
              prestamoId: "50",
              reciboNumero: "P-50",
              estado: "PENDIENTE",
              clasePrestamo: "INTERNO",
              destinatarioEtiqueta: "Sdo. Pérez",
              destinatarioCi: "51234567",
              destinatarioUnidadDestino: null,
              actuanteNombre: null,
              fechaPrestamo: "2026-11-27",
              fechaEstimadaDevolucionTexto: null,
              fechaDevolucion: null,
              comentarios: null,
              equipos: [],
            },
          ],
        });
      }
      return jsonResponse({
        rows: [
          {
            movimientoId: "201",
            fecha: "2026-11-27",
            tipo: "ASIGNACION",
            clase: "INTERNO",
            nombre: "S1",
            anulado: false,
            equipos: [{ equipo: "Casco", cantidad: 1 }],
            articulos: [],
            observaciones: null,
            usuarioEntrega: null,
          },
          {
            movimientoId: "202",
            fecha: "2026-11-26",
            tipo: "ASIGNACION",
            clase: "EXTERNO",
            nombre: "Brigada 5",
            anulado: true,
            equipos: [{ equipo: "Casco", cantidad: 1 }],
            articulos: [],
            observaciones: null,
            usuarioEntrega: null,
          },
        ],
      });
    }) as unknown as typeof fetch;

    const onOpenEntrega = vi.fn();
    const onNavigateView = vi.fn();

    render(
      <DashboardHarness
        canWrite={true}
        isAdmin={true}
        onNavigateView={onNavigateView}
        onOpenEntrega={onOpenEntrega}
        onOpenAsignacion={vi.fn()}
        onOpenPrestamo={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText("Asignaciones vigentes")).toBeTruthy();
    });

    expect(screen.getByText("Préstamos pendientes")).toBeTruthy();
    expect(screen.getByText("Diferencias SIE")).toBeTruthy();
    expect(screen.getByText("Stock negativo en depósito")).toBeTruthy();
    expect(screen.getByText("Entrega")).toBeTruthy();
    expect(screen.getByText("Sdo. López")).toBeTruthy();
    expect(screen.getByText("2 u.").className).toContain("whitespace-nowrap");
    expect(screen.getByText("2 u.").className).toContain("tabular-nums");

    // Orden por severidad y navegación de filas.
    const rowLabels = screen
      .getAllByRole("button")
      .map((b) => b.textContent ?? "")
      .filter((t) =>
        /Stock negativo|Préstamos pendientes|Diferencias SIE|Asignaciones vigentes/.test(t)
      );
    expect(rowLabels.map((t) => t.replace(/^\d+/, "").slice(0, 12))).toEqual([
      "Stock negati",
      "Préstamos pe",
      "Diferencias ",
      "Asignaciones",
    ]);
    fireEvent.click(screen.getByRole("button", { name: /Préstamos pendientes/ }));
    expect(onNavigateView).toHaveBeenCalledWith("prestamos_vigentes");
    expect(screen.getByText("Interno")).toBeTruthy();
    expect(screen.getByText("Externo")).toBeTruthy();
    expect(screen.getAllByText("1 equipo").length).toBe(2);
    expect(screen.queryByText(/0 artículos/)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Nueva entrega" }));
    expect(onOpenEntrega).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Auditoría detallada" }));
    expect(onNavigateView).toHaveBeenCalledWith("auditoria");

    const open = vi.spyOn(window, "open").mockReturnValue(null);
    fireEvent.click(screen.getByRole("button", { name: "Imprimir stock unidad" }));
    expect(open).toHaveBeenCalledWith(
      "/listado-equipos-unidad?autoprint=1",
      "_blank",
      "noopener,noreferrer"
    );
    for (const [name, view] of [
      ["Stock de equipos", "stock_total"],
      ["Asignaciones a recintos", "movimientos_recintos"],
      ["Ver historial", "stock_historial"],
      ["Ver todas", "movimientos_recintos"],
    ] as const) {
      fireEvent.click(screen.getByRole("button", { name }));
      expect(onNavigateView).toHaveBeenLastCalledWith(view);
    }
    const fetchCalls = vi.mocked(globalThis.fetch).mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: "Actualizar resumen" }));
    await waitFor(() =>
      expect(vi.mocked(globalThis.fetch).mock.calls.length).toBeGreaterThan(fetchCalls)
    );
  });

  it("maneja estado vacío y error con botón Reintentar y oculta escritura sin permisos", async () => {
    let shouldFail = true;
    globalThis.fetch = vi.fn(() => {
      if (shouldFail) {
        return jsonResponse({ error: "Fallo temporal de red" }, false, 500);
      }
      return jsonResponse({ resumen: [], historial: [], prestamos: [], rows: [] });
    }) as unknown as typeof fetch;

    render(
      <DashboardHarness
        canWrite={false}
        isAdmin={false}
        onNavigateView={vi.fn()}
        onOpenEntrega={vi.fn()}
        onOpenAsignacion={vi.fn()}
        onOpenPrestamo={vi.fn()}
      />
    );

    expect(screen.queryByRole("button", { name: "Nueva entrega" })).toBeNull();
    expect(await screen.findByText("Fallo temporal de red")).toBeTruthy();
    // Un fallo de carga no debe presentarse como ceros ni como "sin datos".
    expect(screen.queryByText("Asignaciones vigentes")).toBeNull();
    expect(screen.queryByText("No hay asignaciones registradas hasta el momento.")).toBeNull();

    shouldFail = false;
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(
      await screen.findByText("No hay movimientos recientes registrados en el historial de stock.")
    ).toBeTruthy();
    expect(screen.getByText("No hay asignaciones registradas hasta el momento.")).toBeTruthy();
    expect(screen.getByText("Asignaciones vigentes")).toBeTruthy();
  });
});
