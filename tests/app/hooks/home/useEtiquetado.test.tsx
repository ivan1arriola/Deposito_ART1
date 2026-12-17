// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useEtiquetado } from "@/app/hooks/home/useEtiquetado";
import { api } from "@/lib/api";
import type { EtiquetadoDashboardData } from "@/types/etiquetado";
import type { MainView } from "@/types/views";

vi.mock("@/lib/api", () => ({ api: vi.fn() }));
vi.mock("@/lib/handlers-catalog", () => ({ createEquipoHandler: vi.fn() }));

const dashboard: EtiquetadoDashboardData = {
  generatedAt: "2026-12-17T00:00:00Z",
  equipos: [],
  estanterias: [],
  codigosSIE: [],
  cajas: [],
};

function setup(initialProps: MainView) {
  const params = { canWrite: false, loadData: vi.fn(), onStatusChange: vi.fn() };
  return renderHook((activeView: MainView) => useEtiquetado({ activeView, ...params }), {
    initialProps,
  });
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.resetAllMocks();
});

it("evita iniciar la consulta si se sale antes del primer turno del navegador", async () => {
  vi.useFakeTimers();
  vi.mocked(api).mockResolvedValue(dashboard);
  const { rerender } = setup("etiquetado_codigos_sie");
  rerender("dashboard");
  await act(async () => vi.runOnlyPendingTimersAsync());
  expect(api).not.toHaveBeenCalled();
});

it("carga al entrar, reutiliza los datos entre secciones y permite recargar", async () => {
  vi.mocked(api).mockResolvedValue(dashboard);
  const { result, rerender } = setup("dashboard");
  expect(api).not.toHaveBeenCalled();
  rerender("etiquetado_codigos_sie");
  await waitFor(() => expect(result.current.data).toEqual(dashboard));
  expect(api).toHaveBeenCalledTimes(1);

  rerender("etiquetado_listado_cajas");
  expect(result.current.data).toEqual(dashboard);
  expect(api).toHaveBeenCalledTimes(1);

  await act(() => result.current.reload());
  expect(api).toHaveBeenCalledTimes(2);
});

it("conserva el error inicial hasta una recarga manual", async () => {
  vi.mocked(api).mockRejectedValueOnce(new Error("Error de prueba"));
  const { result, rerender } = setup("etiquetado_codigos_sie");
  await waitFor(() => expect(result.current.error).toBe("Error de prueba"));
  rerender("etiquetado_listado_cajas");
  expect(api).toHaveBeenCalledTimes(1);

  vi.mocked(api).mockResolvedValueOnce(dashboard);
  await act(() => result.current.reload());
  expect(result.current.error).toBeNull();
  expect(result.current.data).toEqual(dashboard);
});
