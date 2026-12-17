// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useHomeData } from "@/app/hooks/useHomeData";
import { api } from "@/lib/api";
import type { MainView } from "@/types/views";

vi.mock("@/lib/api", () => ({ api: vi.fn() }));
vi.mock("@/lib/handlers-auth", () => ({
  checkDbInitHandler: vi.fn(async () => ({ needsInit: false })),
  initializeDatabaseHandler: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.resetAllMocks();
});

it.each([
  ["hoja_matrix", "loadHojaMatrix", "hojaMatrixLoading", "hojaMatrixData", "/api/hoja-matrix"],
  [
    "equipo_resumen",
    "loadEquipoResumen",
    "equipoResumenLoading",
    "equipoResumenData",
    "/api/resumen-equipos",
  ],
] as const)(
  "cancela %s al salir y admite una carga nueva al volver",
  async (view, load, loading, data, url) => {
    vi.useFakeTimers();
    const pending = Promise.withResolvers<object>();
    const fresh = { name: "respuesta nueva" };
    vi.mocked(api).mockReturnValueOnce(pending.promise).mockResolvedValueOnce(fresh);
    const onStatusChange = vi.fn();
    const { result, rerender } = renderHook(
      (activeView: MainView) => useHomeData({ activeView, onStatusChange }),
      { initialProps: view as MainView }
    );

    act(() => void result.current[load]());
    expect(result.current[loading]).toBe(true);
    const signal = vi.mocked(api).mock.calls[0]?.[1]?.signal;
    expect(signal?.aborted).toBe(false);

    rerender("dashboard");
    expect(signal?.aborted).toBe(true);
    expect(result.current[loading]).toBe(false);

    rerender(view);
    await act(() => result.current[load]());
    await act(async () => pending.resolve({ name: "respuesta descartada" }));

    expect(result.current[data]).toEqual(fresh);
    expect(result.current[loading]).toBe(false);
    expect(vi.mocked(api).mock.calls.map(([path]) => path)).toEqual([url, url]);
  }
);

it("mantiene una carga administrativa entre vistas administrativas y la cancela al salir", async () => {
  vi.useFakeTimers();
  const pending = Promise.withResolvers<never[]>();
  vi.mocked(api).mockReturnValue(pending.promise);
  const onStatusChange = vi.fn();
  const { result, rerender } = renderHook(
    (activeView: MainView) => useHomeData({ activeView, onStatusChange }),
    { initialProps: "usuarios" as MainView }
  );
  act(() =>
    result.current.setCurrentUser({
      usuarioId: "fixture",
      rangoId: null,
      grado: "",
      nombre: "Prueba",
      apellido: "Local",
      username: "fixture",
      mailReferencia: null,
      rol: "ADMIN",
      accountType: "SISTEMA",
      personalCi: null,
    })
  );

  act(() => void result.current.loadAdminData());
  const signal = vi.mocked(api).mock.calls[0]?.[1]?.signal;
  expect(result.current.firmaConfigLoading).toBe(true);
  rerender("firmas");
  expect(result.current.firmaConfigLoading).toBe(true);
  expect(signal?.aborted).toBe(false);

  rerender("dashboard");
  expect(signal?.aborted).toBe(true);
  expect(result.current.firmaConfigLoading).toBe(false);
  await act(async () => pending.resolve([]));
  expect(result.current.firmaConfig).toBeNull();
});
