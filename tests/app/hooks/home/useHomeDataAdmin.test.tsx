// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useHomeData } from "@/app/hooks/useHomeData";
import { api } from "@/lib/api";
import type { CurrentUser } from "@/types/entities";

vi.mock("@/lib/api", () => ({ api: vi.fn() }));
vi.mock("@/lib/handlers-auth", () => ({
  checkDbInitHandler: vi.fn(async () => ({ needsInit: false })),
  initializeDatabaseHandler: vi.fn(),
}));

const admin: CurrentUser = {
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
};

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.resetAllMocks();
});

it("reutiliza la recarga para el mismo rol y respeta cambios de tipo de cuenta y rol", async () => {
  vi.useFakeTimers();
  vi.mocked(api).mockResolvedValueOnce([]).mockResolvedValueOnce([]).mockResolvedValueOnce(null);
  const onStatusChange = vi.fn();
  const { result } = renderHook(() => useHomeData({ activeView: "usuarios", onStatusChange }));

  await act(() => result.current.loadAdminData());
  expect(api).not.toHaveBeenCalled();

  act(() => result.current.setCurrentUser(admin));
  const reload = result.current.loadAdminData;
  act(() => result.current.setCurrentUser({ ...admin, nombre: "Otro nombre" }));
  expect(result.current.loadAdminData).toBe(reload);

  await act(() => result.current.loadAdminData());
  expect(vi.mocked(api).mock.calls.map(([path]) => path)).toEqual([
    "/api/usuarios",
    "/api/auditoria?limit=200",
    "/api/firma-config",
  ]);

  act(() => result.current.setCurrentUser({ ...admin, rol: "READ_ONLY" }));
  expect(result.current.loadAdminData).not.toBe(reload);
  await act(() => result.current.loadAdminData());

  act(() => result.current.setCurrentUser({ ...admin, accountType: "PERSONAL" }));
  expect(result.current.loadAdminData).not.toBe(reload);
  await act(() => result.current.loadAdminData());

  expect(api).toHaveBeenCalledTimes(3);
});
