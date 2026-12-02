// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useHomeData } from "@/app/hooks/useHomeData";
import { api } from "@/lib/api";
import type { CurrentUser } from "@/types/entities";

vi.mock("@/lib/api", () => ({ api: vi.fn() }));
vi.mock("@/lib/handlers-auth", () => ({
  checkDbInitHandler: vi.fn().mockResolvedValue({ needsInit: false }),
  initializeDatabaseHandler: vi.fn(),
}));

const user: CurrentUser = {
  usuarioId: "admin",
  rangoId: null,
  grado: "",
  nombre: "Usuario",
  apellido: "Prueba",
  username: "admin",
  mailReferencia: null,
  rol: "ADMIN",
  accountType: "SISTEMA",
  personalCi: null,
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("useHomeData", () => {
  it("reserva la carga administrativa para cuentas autorizadas", async () => {
    vi.mocked(api).mockResolvedValue({ user });
    const onStatusChange = vi.fn();
    const { result } = renderHook(() => useHomeData({ onStatusChange, activeView: "dashboard" }));
    await waitFor(() => expect(result.current.currentUser).toEqual(user));
    await waitFor(() => expect(result.current.loading).toBe(false));
    vi.mocked(api).mockClear();

    act(() => result.current.setCurrentUser({ ...user, accountType: "PERSONAL" }));
    await act(async () => result.current.loadAdminData());
    expect(api).not.toHaveBeenCalled();

    act(() => result.current.setCurrentUser(user));
    vi.mocked(api)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce({
        encargadoRango: "Capitán",
        encargadoNombre: "Prueba",
        oficialRango: "",
        oficialNombre: "",
      });
    await act(async () => result.current.loadAdminData());
    expect(api).toHaveBeenCalledTimes(3);
    expect(result.current.firmaConfigDraft.encargadoNombre).toBe("Prueba");
  });
});
