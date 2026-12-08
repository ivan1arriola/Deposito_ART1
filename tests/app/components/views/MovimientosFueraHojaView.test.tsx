// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MovimientosFueraHojaView } from "@/app/components/views/MovimientosFueraHojaView";
import type { MovimientoFueraHojaViewRow } from "@/types/views";

const fila: MovimientoFueraHojaViewRow = {
  movimientoId: "sintetico-1",
  fecha: "2026-11-27",
  tipo: "ENTREGA",
  ci: "00000001",
  persona: "Persona de prueba",
  gradoAbreviacion: "Sdo.",
  gradoOrden: 1,
  equipo: "Linterna sintética",
  cantidad: 2,
  observaciones: null,
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function renderVista() {
  return render(<MovimientosFueraHojaView canWrite={false} onOpenRegistro={vi.fn()} />);
}

describe("MovimientosFueraHojaView", () => {
  it("reintenta una carga fallida y conserva la consulta, filtros y salida de impresión", async () => {
    const retry = Promise.withResolvers<Response>();
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: "Falla sintética de consulta" }), { status: 500 })
      )
      .mockReturnValueOnce(retry.promise);
    vi.stubGlobal("fetch", fetchMock);
    const open = vi.spyOn(window, "open").mockReturnValue(null);

    renderVista();

    expect(screen.getByText("Cargando movimientos fuera de hoja...")).toBeTruthy();
    expect(await screen.findByText("Falla sintética de consulta")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Actualizar" }));
    expect(screen.queryByText("Falla sintética de consulta")).toBeNull();
    expect(screen.getByText("Cargando movimientos fuera de hoja...")).toBeTruthy();
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Actualizando..." }).disabled
    ).toBe(true);

    retry.resolve(
      new Response(
        JSON.stringify({
          generatedAt: "2026-11-27",
          total: 2,
          rows: [fila, { ...fila, movimientoId: "sintetico-2", equipo: "Casco sintético" }],
        })
      )
    );
    expect(await screen.findByText("Linterna sintética")).toBeTruthy();
    expect(screen.getByText("Generado: 27/11/2026")).toBeTruthy();
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Actualizar" }).disabled).toBe(
      false
    );

    fireEvent.change(
      screen.getByPlaceholderText("Buscar por CI, persona, equipo, fecha u observaciones"),
      {
        target: { value: "linterna" },
      }
    );
    expect(screen.getByText("Mostrando 1 de 2")).toBeTruthy();
    expect(screen.queryByText("Casco sintético")).toBeNull();
    fireEvent.change(screen.getByLabelText("Ordenar por"), { target: { value: "equipo" } });
    fireEvent.change(screen.getByLabelText("Dirección"), { target: { value: "asc" } });
    fireEvent.click(screen.getByRole("button", { name: "Imprimir PDF" }));
    expect(open).toHaveBeenCalledWith(
      "/api/hojas-de-entrega/movimientos-fuera-hoja/pdf?sortBy=equipo&sortDirection=asc",
      "_blank"
    );

    expect(fetchMock).toHaveBeenCalledTimes(2);
    for (const [url, options] of fetchMock.mock.calls) {
      expect(url).toMatch(/^\/api\/hojas-de-entrega\/movimientos-fuera-hoja\?ts=\d+$/);
      expect(options?.method ?? "GET").toBe("GET");
      expect(options?.cache).toBe("no-store");
    }
  });

  it.each([null, {}, { error: "" }])(
    "conserva el mensaje genérico ante HTTP fallido: %j",
    async (payload) => {
      vi.stubGlobal(
        "fetch",
        vi
          .fn<typeof fetch>()
          .mockResolvedValueOnce(new Response(JSON.stringify(payload), { status: 500 }))
      );

      renderVista();

      expect(await screen.findByText("Error", { exact: true })).toBeTruthy();
    }
  );

  it("informa el error genérico cuando la consulta rechaza sin un Error", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockRejectedValueOnce("rechazo sintético"));

    renderVista();

    expect(await screen.findByText("No se pudo cargar el listado.")).toBeTruthy();
  });
});
