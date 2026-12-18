// @vitest-environment jsdom

import { renderHook, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { usePersonalContactSave } from "@/app/hooks/home/usePersonalContactSave";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({ api: vi.fn() }));

const input = { telefonoContacto: null, mailReferencia: "sintetico@example.invalid" };

function ports() {
  return {
    sessionVersion: { current: 1 },
    setProfile: vi.fn(),
    setStatus: vi.fn(),
    reloadProfile: vi.fn(async () => {}),
  };
}

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe("Guardado de contacto propio", () => {
  it.each([null, { accountType: "SISTEMA" } as const])(
    "no escribe sin una cuenta personal (%j)",
    async (currentUser) => {
      const dependencies = ports();
      const { result } = renderHook(() => usePersonalContactSave({ ...dependencies, currentUser }));

      await expect(result.current(input)).rejects.toThrow("No autorizado.");
      expect(api).not.toHaveBeenCalled();
      expect(dependencies.setProfile).not.toHaveBeenCalled();
      expect(dependencies.setStatus).not.toHaveBeenCalled();
      expect(dependencies.reloadProfile).not.toHaveBeenCalled();
    }
  );

  it("propaga el error original sin modificar ni recargar la ficha", async () => {
    const dependencies = ports();
    const { result } = renderHook(() =>
      usePersonalContactSave({ ...dependencies, currentUser: { accountType: "PERSONAL" } })
    );
    const failure = new Error("Fallo sintético.");
    vi.mocked(api).mockRejectedValueOnce(failure);

    await expect(result.current(input)).rejects.toBe(failure);
    expect(dependencies.setProfile).not.toHaveBeenCalled();
    expect(dependencies.setStatus).not.toHaveBeenCalled();
    expect(dependencies.reloadProfile).not.toHaveBeenCalled();
  });
});
