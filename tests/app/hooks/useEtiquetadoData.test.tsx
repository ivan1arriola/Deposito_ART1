// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useEtiquetadoData } from "@/app/hooks/home/useEtiquetadoData";
import { api } from "@/lib/api";
import type { EtiquetadoDashboardData } from "@/types/etiquetado";

vi.mock("@/lib/api", () => ({ api: vi.fn() }));

const dashboard: EtiquetadoDashboardData = {
  generatedAt: "2026-12-02T00:00:00Z",
  equipos: [],
  estanterias: [],
  codigosSIE: [],
  cajas: [],
};

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe("useEtiquetadoData", () => {
  it("carga al entrar, conserva el catálogo al salir y admite recarga", async () => {
    vi.mocked(api).mockResolvedValue(dashboard);
    const { result, rerender } = renderHook(
      ({ section }: { section: string | null }) => useEtiquetadoData(section),
      { initialProps: { section: null as string | null } }
    );
    expect(result.current.loading).toBe(false);
    expect(api).not.toHaveBeenCalled();

    rerender({ section: "listado_cajas" });
    await waitFor(() => expect(result.current.data).toEqual(dashboard));
    rerender({ section: null });
    expect(result.current.data).toEqual(dashboard);
    rerender({ section: "codigos_sie" });
    expect(api).toHaveBeenCalledTimes(1);

    const updated = { ...dashboard, generatedAt: "2026-12-03T00:00:00Z" };
    vi.mocked(api).mockResolvedValue(updated);
    await act(async () => result.current.reload());
    expect(result.current.data).toEqual(updated);

    rerender({ section: null });
    act(() => result.current.reset());
    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it("comunica fallos y recupera la carga", async () => {
    vi.mocked(api).mockRejectedValueOnce(new Error("Sin conexión"));
    const { result } = renderHook(() => useEtiquetadoData("listado_cajas"));
    await waitFor(() => expect(result.current.error).toBe("Sin conexión"));
    expect(result.current.loading).toBe(false);

    vi.mocked(api).mockRejectedValueOnce("Desconocido");
    await act(async () => result.current.load());
    expect(result.current.error).toBe("No se pudo cargar el modulo de etiquetado.");

    vi.mocked(api).mockResolvedValue(dashboard);
    act(() => result.current.clearError());
    await waitFor(() => expect(result.current.data).toEqual(dashboard));
  });

  it("cancela y descarta una respuesta al abandonar el módulo", async () => {
    let resolve: (value: EtiquetadoDashboardData) => void = () => undefined;
    vi.mocked(api).mockImplementationOnce(() => new Promise((done) => (resolve = done)));
    const { result, rerender } = renderHook(
      ({ section }: { section: string | null }) => useEtiquetadoData(section),
      { initialProps: { section: "listado_cajas" as string | null } }
    );
    const signal = vi.mocked(api).mock.calls[0]?.[1]?.signal;
    rerender({ section: null });
    expect(signal?.aborted).toBe(true);
    await act(async () => resolve(dashboard));
    expect(result.current.data).toBeNull();
  });
});
