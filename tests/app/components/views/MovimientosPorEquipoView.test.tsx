// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MovimientosPorEquipoView } from "@/app/components/views/MovimientosPorEquipoView";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("MovimientosPorEquipoView", () => {
  it("limpia el error al actualizar el catálogo y conserva la selección de un equipo", async () => {
    const equipos = [
      { equipoId: "17", nombre: "Elemento de prueba A", activo: true },
      { equipoId: "42", nombre: "Elemento de prueba B", activo: false },
    ];
    const { promise, resolve } = Promise.withResolvers<Response>();
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ error: "Menú no disponible" }, { status: 503 }))
      .mockReturnValueOnce(promise)
      .mockResolvedValueOnce(
        Response.json({
          equipos,
          selectedItem: equipos[1],
          rows: [],
          total: 0,
          generatedAt: "2026-11-27T11:00:00.000Z",
        })
      );
    vi.stubGlobal("fetch", fetchMock);
    render(<MovimientosPorEquipoView />);
    expect(
      (screen.getByRole("button", { name: /Actualizando/ }) as HTMLButtonElement).disabled
    ).toBe(true);
    expect(await screen.findByText("Menú no disponible")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Actualizar" }));
    expect(screen.queryByText("Menú no disponible")).toBeNull();
    expect(
      (screen.getByRole("button", { name: /Actualizando/ }) as HTMLButtonElement).disabled
    ).toBe(true);
    expect(fetchMock.mock.calls).toEqual(
      [0, 1].map(() => [
        expect.stringMatching(/^\/api\/equipos\/movimientos\?ts=\d+$/),
        { cache: "no-store" },
      ])
    );

    resolve(Response.json({ equipos }));
    await screen.findByText("2 de 2 equipos");
    fireEvent.click(screen.getByRole("button", { name: "Fuera de hoja" }));
    expect(screen.queryByText("Elemento de prueba A")).toBeNull();
    const row = screen.getByRole("listitem");
    expect(within(row).getByText("Elemento de prueba B")).toBeTruthy();
    fireEvent.click(within(row).getByRole("button", { name: "Ver" }));
    expect(await screen.findByText("Movimientos del equipo seleccionado")).toBeTruthy();
    expect(screen.getByText("Elemento de prueba B")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      expect.stringMatching(
        /^\/api\/equipos\/movimientos\?equipoId=42&sortBy=[^&]+&sortDirection=[^&]+&tipos=[^&]+&ts=\d+$/
      ),
      { cache: "no-store" }
    );
  });

  it.each([
    ["error de red", "sin conexión", "No se pudo cargar el menú de equipos."],
    ["error HTTP sin mensaje", Response.json({ error: "" }, { status: 500 }), "Error"],
    ["error HTTP no estructurado", Response.json("Sin datos", { status: 500 }), "Error"],
  ])("conserva el mensaje genérico de %s", async (_description, result, expected) => {
    const fetchMock = vi.fn<typeof fetch>();
    if (typeof result === "string") fetchMock.mockRejectedValue(result);
    else fetchMock.mockResolvedValue(result);
    vi.stubGlobal("fetch", fetchMock);
    render(<MovimientosPorEquipoView />);
    expect(await screen.findByText(expected, { exact: true })).toBeTruthy();
  });
});
