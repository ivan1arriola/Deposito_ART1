// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useRemoteResource } from "@/app/hooks/useRemoteResource";

afterEach(cleanup);

describe("useRemoteResource", () => {
  it("carga, actualiza, conserva datos ante errores y permite reintentar", async () => {
    const request = vi
      .fn<() => Promise<string>>()
      .mockResolvedValueOnce("Inicial")
      .mockRejectedValueOnce(new Error("Falla"))
      .mockRejectedValueOnce("Falla desconocida")
      .mockResolvedValueOnce("Actualizado");
    const { result } = renderHook(() => useRemoteResource(request, "Error de respaldo"));

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.data).toBe("Inicial"));
    expect(result.current.loading).toBe(false);

    await act(async () => result.current.refresh());
    expect(result.current.error).toBe("Falla");
    expect(result.current.data).toBe("Inicial");

    await act(async () => result.current.refresh());
    expect(result.current.error).toBe("Error de respaldo");

    await act(async () => result.current.refresh());
    expect(result.current.error).toBeNull();
    expect(result.current.data).toBe("Actualizado");
  });

  it("descarta resultados y errores de solicitudes sustituidas", async () => {
    let resolveOld: (value: string) => void = () => undefined;
    let rejectOld: (reason: Error) => void = () => undefined;
    const request = vi
      .fn<() => Promise<string>>()
      .mockImplementationOnce(() => new Promise((resolve) => (resolveOld = resolve)))
      .mockImplementationOnce(() => new Promise((_resolve, reject) => (rejectOld = reject)))
      .mockResolvedValueOnce("Vigente");
    const { result, unmount } = renderHook(() => useRemoteResource(request, "Error"));

    let pending = Promise.resolve();
    act(() => {
      pending = result.current.refresh();
    });
    await act(async () => result.current.refresh());
    await act(async () => {
      resolveOld("Obsoleto");
      rejectOld(new Error("Obsoleto"));
      await pending;
    });
    expect(result.current.data).toBe("Vigente");
    expect(result.current.error).toBeNull();
    unmount();
  });
});
