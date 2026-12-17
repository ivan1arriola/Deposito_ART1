// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MovimientosPorEquipoView } from "@/app/components/views/MovimientosPorEquipoView";
import type { EquipoMovimientoViewRow } from "@/types/views";

const item = { equipoId: "42", nombre: "Artículo de prueba", activo: true };
const row: EquipoMovimientoViewRow = {
  movimientoId: "fixture",
  fecha: "2026-12-17",
  tipo: "ENTREGA",
  tipoLabel: "Entrega",
  prestamoEstado: null,
  clasePrestamo: null,
  ci: "12345678",
  perfilCi: "12345678",
  persona: "Persona de prueba",
  gradoAbreviacion: "",
  gradoOrden: null,
  cantidad: 1,
  observaciones: null,
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.each([false, true])(
  "usa el instante del clic en consulta, recarga y ficha (préstamo: %s)",
  async (loan) => {
    const detail = {
      registroId: row.movimientoId,
      prestamoId: row.movimientoId,
      destinatarioTipo: "PERSONAL",
      ci: row.ci,
      perfilCi: row.perfilCi,
      destinatarioCi: row.ci,
      equipos: [],
    };
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      if (
        String(input).startsWith("/api/registros/") ||
        String(input).startsWith("/api/prestamos/")
      ) {
        return Response.json(detail);
      }
      return Response.json({
        equipos: [item],
        selectedItem: item,
        generatedAt: "2026-12-17T00:00:00Z",
        total: 1,
        rows: [loan ? { ...row, tipo: "PRESTAMO", prestamoEstado: "PENDIENTE" } : row],
      });
    });
    vi.stubGlobal("fetch", fetchMock);
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    render(<MovimientosPorEquipoView />);
    const view = await screen.findByRole("button", { name: "Ver" });

    const now = vi.spyOn(Date, "now").mockReturnValue(1700000000100);
    fireEvent.click(view);
    const profile = await screen.findByRole("button", { name: row.ci! });
    expect(within(screen.getByRole("table")).getByText(row.persona)).toBeTruthy();
    const query = (call: number) =>
      new URL(String(fetchMock.mock.calls[call]?.[0]), window.location.origin).searchParams;
    expect(query(1).get("equipoId")).toBe(item.equipoId);
    expect(query(1).get("ts")).toBe("1700000000100");

    now.mockReturnValue(1700000000200);
    fireEvent.click(profile);
    expect(open).toHaveBeenLastCalledWith(
      "/api/hoja-de-entrega/12345678/pdf?inline=1&ts=1700000000200",
      "_blank",
      "noopener,noreferrer"
    );

    const panel = screen.getByText("Movimientos del equipo seleccionado").closest("article");
    if (!panel) throw new Error("Falta el panel de movimientos.");
    now.mockReturnValue(1700000000300);
    fireEvent.click(within(panel).getByRole("button", { name: "Actualizar" }));
    await within(panel).findByRole("button", { name: "Actualizar" });
    expect(query(2).get("ts")).toBe("1700000000300");

    fireEvent.click(screen.getByRole("button", { name: loan ? "Ver préstamo" : "Ver movimiento" }));
    const modal = await screen.findByRole("dialog");
    now.mockReturnValue(1700000000400);
    fireEvent.click(within(modal).getByRole("button", { name: row.ci! }));
    expect(open).toHaveBeenLastCalledWith(
      "/api/hoja-de-entrega/12345678/pdf?inline=1&ts=1700000000400",
      "_blank",
      "noopener,noreferrer"
    );
  }
);
