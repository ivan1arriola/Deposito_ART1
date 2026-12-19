// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { api } from "@/lib/api";
import type { CurrentUser } from "@/types/entities";

const state = vi.hoisted(() => ({ setLoading: null as ((loading: boolean) => void) | null }));
vi.mock("next-auth/react", () => ({ useSession: () => ({ data: null }) }));
vi.mock("@/lib/api", () => ({ api: vi.fn() }));
vi.mock("@/app/hooks/useHomeData", async (original) => {
  const { useHomeData } = await original<typeof import("@/app/hooks/useHomeData")>();
  return {
    useHomeData: (input: Parameters<typeof useHomeData>[0]) => {
      const data = useHomeData(input);
      state.setLoading = data.setLoading;
      return { ...data, coreDataLoaded: true };
    },
  };
});
vi.mock("@/app/components/home/overlays/HomeOverlaysLayer", () => ({
  HomeOverlaysLayer: ({
    isAppGlobalBusy,
    appBusyLabel,
  }: {
    isAppGlobalBusy: boolean;
    appBusyLabel: string;
  }) => (isAppGlobalBusy ? <output aria-label="Indicador de carga">{appBusyLabel}</output> : null),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.resetAllMocks();
  state.setLoading = null;
  window.history.replaceState(null, "", "/");
});

it("rota los cuatro avisos de carga y reinicia el ciclo después de terminar", async () => {
  const user: CurrentUser = {
    usuarioId: "usuario-sintetico",
    accountType: "SISTEMA",
    rol: "READ_ONLY",
    nombre: "Prueba",
    apellido: "Sintética",
    username: "usuario-sintetico",
    grado: "",
    rangoId: null,
    mailReferencia: null,
    personalCi: null,
  };
  vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockRejectedValue(new Error("Red aislada.")));
  vi.mocked(api).mockImplementation(async (path) => {
    if (path === "/api/auth/me") return { user };
    if (path === "/api/db-init") return { needsInit: false, userCount: 1 };
    throw new Error("Ruta no configurada en la prueba.");
  });

  const { unmount } = render(<Home />);
  await screen.findByRole("main");
  await waitFor(() => expect(screen.queryByLabelText("Indicador de carga")).toBeNull());
  const setLoading = state.setLoading;
  expect(setLoading).toBeTypeOf("function");
  if (!setLoading) throw new Error("No se inició el controlador de carga.");

  vi.useFakeTimers();
  const setInterval = vi.spyOn(window, "setInterval");
  const clearInterval = vi.spyOn(window, "clearInterval");
  act(() => setLoading(true));
  const timerIds = () =>
    setInterval.mock.results
      .filter(
        (result, index) => result.type === "return" && setInterval.mock.calls[index][1] === 1550
      )
      .map((result) => result.value);
  expect(timerIds()).toHaveLength(1);
  const label = () => screen.getByLabelText("Indicador de carga").textContent;
  const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms));
  expect(label()).toMatch(/^Consultando base/);
  tick(1549);
  expect(label()).toMatch(/^Consultando base/);
  tick(1);
  expect(label()).toMatch(/^Cargando tallas/);
  tick(1550);
  expect(label()).toMatch(/^Consolidando movimientos/);
  tick(1550);
  expect(label()).toMatch(/^Aplicando permisos/);
  tick(1550);
  expect(label()).toMatch(/^Consultando base/);
  tick(1550);
  expect(label()).toMatch(/^Cargando tallas/);

  act(() => setLoading(false));
  expect(screen.queryByLabelText("Indicador de carga")).toBeNull();
  expect(clearInterval).toHaveBeenCalledWith(timerIds()[0]);
  tick(3100);
  act(() => setLoading(true));
  expect(label()).toMatch(/^Consultando base/);
  expect(timerIds()).toHaveLength(2);
  unmount();
  expect(clearInterval).toHaveBeenCalledWith(timerIds()[1]);
});
