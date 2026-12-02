// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useRecordatoriosData } from "@/app/hooks/home/useRecordatoriosData";
import { api } from "@/lib/api";
import type { RecordatorioTarea } from "@/types/entities";

vi.mock("@/lib/api", () => ({ api: vi.fn() }));

const task: RecordatorioTarea = {
  tareaId: "1",
  usuarioId: "a",
  titulo: "Tarea",
  nota: "",
  fechaLimite: null,
  prioridad: "NORMAL",
  completada: false,
  createdAt: "2026-12-02",
  updatedAt: "2026-12-02",
};

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe("useRecordatoriosData", () => {
  it("no consulta sin usuario y limpia datos de una sesión anterior", async () => {
    vi.mocked(api).mockResolvedValueOnce([task]).mockResolvedValueOnce({ mostrarMuneco: false });
    const { result, rerender } = renderHook(
      ({ owner }: { owner: string | null }) => useRecordatoriosData(owner),
      { initialProps: { owner: null as string | null } }
    );
    await act(async () => result.current.load());
    expect(api).not.toHaveBeenCalled();
    rerender({ owner: "a" });
    await waitFor(() => expect(result.current.tasks).toEqual([task]));
    expect(result.current.config.mostrarMuneco).toBe(false);
    expect(result.current.loading).toBe(false);

    vi.mocked(api).mockResolvedValueOnce([]).mockResolvedValueOnce({ mostrarMuneco: true });
    rerender({ owner: "b" });
    expect(result.current.tasks).toEqual([]);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.config.mostrarMuneco).toBe(true);
    rerender({ owner: null });
    expect(result.current.tasks).toEqual([]);
  });

  it("propaga errores y permite actualizar manualmente", async () => {
    vi.mocked(api).mockRejectedValueOnce(new Error("Falla")).mockResolvedValueOnce({});
    const { result } = renderHook(() => useRecordatoriosData("a"));
    await waitFor(() => expect(result.current.error).toBe("Falla"));
    vi.mocked(api).mockRejectedValueOnce("Desconocido").mockResolvedValueOnce({});
    await act(async () => result.current.load());
    expect(result.current.error).toBe("No se pudieron cargar los recordatorios.");
    vi.mocked(api).mockResolvedValueOnce([task]).mockResolvedValueOnce({ mostrarMuneco: true });
    await act(async () => result.current.load());
    expect(result.current.tasks).toEqual([task]);
    expect(result.current.error).toBeNull();
  });

  it("descarta la respuesta de un usuario que cerró sesión", async () => {
    let resolve: (value: RecordatorioTarea[]) => void = () => undefined;
    vi.mocked(api)
      .mockImplementationOnce(() => new Promise((done) => (resolve = done)))
      .mockResolvedValueOnce({ mostrarMuneco: false });
    const { result, rerender } = renderHook(
      ({ owner }: { owner: string | null }) => useRecordatoriosData(owner),
      { initialProps: { owner: "a" as string | null } }
    );
    const signal = vi.mocked(api).mock.calls[0]?.[1]?.signal;
    rerender({ owner: null });
    expect(signal?.aborted).toBe(true);
    await act(async () => resolve([task]));
    expect(result.current.tasks).toEqual([]);
  });
});
