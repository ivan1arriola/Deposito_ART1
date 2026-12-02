// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MovimientosFueraHojaView } from "@/app/components/views/MovimientosFueraHojaView";
import { MovimientosPorEquipoView } from "@/app/components/views/MovimientosPorEquipoView";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Vistas de movimientos", () => {
  it("carga los movimientos fuera de hoja sin caché", async () => {
    const request = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ generatedAt: "2026-12-02T00:00:00Z", total: 0, rows: [] }),
    });
    vi.stubGlobal("fetch", request);
    render(<MovimientosFueraHojaView canWrite={false} onOpenRegistro={vi.fn()} />);
    expect(
      await screen.findByText("No hay movimientos para mostrar con el filtro actual.")
    ).toBeTruthy();
    expect(request).toHaveBeenCalledWith("/api/hojas-de-entrega/movimientos-fuera-hoja", {
      cache: "no-store",
    });
  });

  it("carga el catálogo de equipos sin caché", async () => {
    const request = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ equipos: [], total: 0, rows: [], selectedItem: null }),
    });
    vi.stubGlobal("fetch", request);
    render(<MovimientosPorEquipoView />);
    expect(await screen.findByText("No hay equipos registrados para mostrar.")).toBeTruthy();
    expect(request).toHaveBeenCalledWith("/api/equipos/movimientos", { cache: "no-store" });
  });
});
