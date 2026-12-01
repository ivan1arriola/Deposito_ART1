// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useArticuloEntregaDelete } from "@/app/components/views/articulo-entregas/useArticuloEntregaDelete";

const entrega = {
  articuloEntregaPersonalId: "7",
  personalCi: "1",
  personalLabel: "A",
  ordenanteCi: "2",
  ordenanteLabel: "B",
  usuarioEntregaId: "u",
  usuarioEntregaLabel: "C",
  fecha: "2026-11-20",
  comentario: null,
  equipos: [],
};

afterEach(() => vi.restoreAllMocks());

describe("useArticuloEntregaDelete", () => {
  it("ignora solicitudes y confirmaciones si no es administrador", async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const { result } = renderHook(() =>
      useArticuloEntregaDelete({ isAdmin: false, onDeleted: vi.fn() })
    );
    act(() => result.current.request(entrega));
    expect(result.current.target).toBeNull();
    await act(() => result.current.confirm());
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("no llama a la API al confirmar sin una entrega seleccionada", async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const { result } = renderHook(() =>
      useArticuloEntregaDelete({ isAdmin: true, onDeleted: vi.fn() })
    );
    await act(() => result.current.confirm());
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("conserva el objetivo y expone el mensaje cuando la eliminación falla", async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new Error("Sin conexión");
    }) as unknown as typeof fetch;
    const onDeleted = vi.fn();
    const { result } = renderHook(() => useArticuloEntregaDelete({ isAdmin: true, onDeleted }));
    act(() => result.current.request(entrega));
    await act(() => result.current.confirm());
    expect(result.current.error).toBe("Sin conexión");
    expect(result.current.target).toEqual(entrega);
    expect(onDeleted).not.toHaveBeenCalled();
    act(() => result.current.cancel());
    expect(result.current.target).toBeNull();
    expect(result.current.error).toBeNull();
  });
});
