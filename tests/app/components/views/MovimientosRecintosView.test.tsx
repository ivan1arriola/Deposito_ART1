// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MovimientosRecintosView } from "@/app/components/views/MovimientosRecintosView";
import type { MovimientoRecintoViewRow } from "@/types/views";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const ROWS: MovimientoRecintoViewRow[] = [
  {
    movimientoId: "101",
    fecha: "2026-11-27",
    tipo: "ASIGNACION",
    clase: "INTERNO",
    nombre: "Batería A",
    anulado: false,
    equipos: [{ equipo: "Casco táctico", cantidad: 2 }],
    articulos: [{ articuloId: 5, articulo: "Resma A4", tipo: "OFICINA", cantidad: 3 }],
    observaciones: "Dotación anual",
    usuarioEntrega: "García, Luis",
  },
  {
    movimientoId: "102",
    fecha: "2026-11-26",
    tipo: "ASIGNACION",
    clase: "EXTERNO",
    nombre: "Brigada No. 5",
    anulado: true,
    equipos: [{ equipo: "Carpa", cantidad: 1 }],
    articulos: [],
    observaciones: "Anulada por error de destino",
    usuarioEntrega: "García, Luis",
  },
];

describe("MovimientosRecintosView (#16 y artículos/anuladas)", () => {
  it("muestra acciones con texto visible >=44px, artículos, estado Anulada y detalle completo", async () => {
    globalThis.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        json: async () => ({
          generatedAt: "2026-11-27T11:00:00.000Z",
          total: ROWS.length,
          rows: ROWS,
        }),
      } as Response)
    ) as unknown as typeof fetch;

    const onRectify = vi.fn();
    const onDelete = vi.fn();
    const openSpy = vi.spyOn(window, "open").mockReturnValue({} as Window);

    render(
      <MovimientosRecintosView
        canWrite={true}
        canDelete={true}
        onOpenRegistro={vi.fn()}
        onDeleteRegistro={onDelete}
        onRectifyRegistro={onRectify}
      />
    );

    await waitFor(() => {
      expect(screen.getAllByText("Batería A").length).toBeGreaterThan(0);
    });

    expect(screen.getAllByText("Resma A4").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Anulada").length).toBeGreaterThan(0);

    const detalleBtn = screen.getAllByRole("button", {
      name: "Ver detalle de asignación Batería A",
    })[0];
    const imprimirBtn = screen.getAllByRole("button", {
      name: "Imprimir recibo de asignación Batería A",
    })[0];
    const editarBtn = screen.getAllByRole("button", {
      name: "Editar asignación Batería A",
    })[0];
    const anularBtn = screen.getAllByRole("button", {
      name: "Anular asignación Batería A",
    })[0];

    expect(detalleBtn.className).toContain("min-h-[44px]");
    expect(imprimirBtn.className).toContain("min-h-[44px]");
    expect(editarBtn.className).toContain("min-h-[44px]");
    expect(anularBtn.className).toContain("min-h-[44px]");

    const editarAnuladaBtn = screen.getAllByRole("button", {
      name: "Editar asignación Brigada No. 5",
    })[0] as HTMLButtonElement;
    const anularAnuladaBtn = screen.getAllByRole("button", {
      name: "Anular asignación Brigada No. 5",
    })[0] as HTMLButtonElement;
    expect(editarAnuladaBtn.disabled).toBe(true);
    expect(anularAnuladaBtn.disabled).toBe(true);

    fireEvent.click(editarBtn);
    expect(onRectify).toHaveBeenCalledWith("101");

    fireEvent.click(imprimirBtn);
    expect(openSpy).toHaveBeenCalledWith(
      "/api/registros/101/recibo",
      "_blank",
      "noopener,noreferrer"
    );

    fireEvent.click(
      screen.getAllByRole("button", {
        name: "Imprimir recibo de asignación Batería A (solo equipos)",
      })[0]
    );
    expect(openSpy).toHaveBeenLastCalledWith(
      "/api/registros/101/recibo?soloEquipos=1",
      "_blank",
      "noopener,noreferrer"
    );
    fireEvent.click(screen.getByRole("button", { name: "Imprimir listado" }));
    expect(openSpy).toHaveBeenLastCalledWith("/listado-asignaciones?autoprint=1", "_blank");
    fireEvent.click(screen.getByRole("button", { name: "Imprimir listado (solo equipos)" }));
    expect(openSpy).toHaveBeenLastCalledWith(
      "/listado-asignaciones?autoprint=1&soloEquipos=1",
      "_blank"
    );

    fireEvent.click(anularBtn);
    expect(onDelete).toHaveBeenCalledWith("101", "2026-11-27", "Batería A", expect.any(Function));

    fireEvent.click(detalleBtn);
    expect(await screen.findByText("Detalle de Asignación")).toBeTruthy();
    expect(screen.getAllByText("Artículos").length).toBeGreaterThanOrEqual(2);
  });

  it("reintenta la lectura y vuelve a consultar solo cuando se confirma la anulación", async () => {
    let completeRetry: (response: Response) => void = () => {};
    const retry = new Promise<Response>((resolve) => {
      completeRetry = resolve;
    });
    const generatedAt = "2026-11-27T11:00:00.000Z";
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ error: "Listado no disponible" }, { status: 503 }))
      .mockReturnValueOnce(retry)
      .mockResolvedValueOnce(
        Response.json({ generatedAt, total: 1, rows: [{ ...ROWS[0], anulado: true }] })
      );
    vi.stubGlobal("fetch", fetchMock);
    const onDelete =
      vi.fn<(id: string, fecha: string, nombre: string, onSuccess: () => void) => void>();

    render(
      <MovimientosRecintosView
        canWrite={true}
        canDelete={true}
        onOpenRegistro={vi.fn()}
        onDeleteRegistro={onDelete}
        onRectifyRegistro={vi.fn()}
      />
    );

    expect(
      (screen.getByRole("button", { name: /Actualizando/ }) as HTMLButtonElement).disabled
    ).toBe(true);
    expect(await screen.findByText("Listado no disponible")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Actualizar" }));
    expect(screen.queryByText("Listado no disponible")).toBeNull();
    expect(
      (screen.getByRole("button", { name: /Actualizando/ }) as HTMLButtonElement).disabled
    ).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    completeRetry(Response.json({ generatedAt, total: ROWS.length, rows: ROWS }));
    expect(await screen.findByText("Mostrando 2 de 2")).toBeTruthy();
    expect(screen.getByText(/Generado:/)).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: "Anular asignación Batería A" })[0]);
    expect(onDelete).toHaveBeenCalledExactlyOnceWith(
      "101",
      "2026-11-27",
      "Batería A",
      expect.any(Function)
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const calls = onDelete.mock.calls;
    await act(async () => calls[0][3]());
    expect(screen.getByText("Mostrando 1 de 1")).toBeTruthy();
    expect(
      (
        screen.getAllByRole("button", {
          name: "Anular asignación Batería A",
        })[0] as HTMLButtonElement
      ).disabled
    ).toBe(true);
    expect(fetchMock.mock.calls).toEqual(
      Array.from({ length: 3 }, () => [
        expect.stringMatching(/^\/api\/movimientos\/recintos\?ts=\d+$/),
        { cache: "no-store" },
      ])
    );
  });

  it.each([
    ["cuerpo no estructurado", "No disponible"],
    ["objeto sin error", { message: "No disponible" }],
    ["mensaje vacío", { error: "" }],
  ])("mantiene el error genérico de HTTP ante %s", async (_description, body) => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockResolvedValue(Response.json(body, { status: 500 }))
    );
    render(
      <MovimientosRecintosView
        canWrite={false}
        canDelete={false}
        onOpenRegistro={vi.fn()}
        onDeleteRegistro={vi.fn()}
        onRectifyRegistro={vi.fn()}
      />
    );
    expect(await screen.findByText("Error", { exact: true })).toBeTruthy();
  });

  it("mantiene el mensaje genérico ante un rechazo no estándar de la lectura", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockRejectedValue("Desconectado"));
    render(
      <MovimientosRecintosView
        canWrite={false}
        canDelete={false}
        onOpenRegistro={vi.fn()}
        onDeleteRegistro={vi.fn()}
        onRectifyRegistro={vi.fn()}
      />
    );
    expect(await screen.findByText("No se pudo cargar el listado.")).toBeTruthy();
  });

  it("oculta botones de edición/anulación según permisos", async () => {
    globalThis.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        json: async () => ({
          generatedAt: "2026-11-27T11:00:00.000Z",
          total: 1,
          rows: [ROWS[0]],
        }),
      } as Response)
    ) as unknown as typeof fetch;

    render(
      <MovimientosRecintosView
        canWrite={false}
        canDelete={false}
        onOpenRegistro={vi.fn()}
        onDeleteRegistro={vi.fn()}
        onRectifyRegistro={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getAllByText("Batería A").length).toBeGreaterThan(0);
    });

    expect(screen.queryByRole("button", { name: /Editar asignación/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /Anular asignación/i })).toBeNull();
    expect(
      screen.getAllByRole("button", { name: "Ver detalle de asignación Batería A" }).length
    ).toBeGreaterThan(0);
  });
});
