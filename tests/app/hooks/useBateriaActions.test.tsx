// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useBateriaActions } from "@/app/hooks/useBateriaActions";
import { deleteBateriaHandler, updateBateriaHandler } from "@/lib/handlers-catalog";

vi.mock("@/lib/handlers-catalog", () => ({
  updateBateriaHandler: vi.fn(),
  deleteBateriaHandler: vi.fn(),
}));

function setup(isAdmin: boolean) {
  const params = {
    isAdmin,
    baterias: [{ bateriaId: 1, nombre: "Batería A", orden: 1 }],
    editBateriaNombre: "Batería B",
    editBateriaOrden: "",
    setEditBateriaId: vi.fn(),
    setEditBateriaNombre: vi.fn(),
    setEditBateriaOrden: vi.fn(),
    setStatus: vi.fn(),
    loadData: vi.fn(async () => {}),
    openConfirmDialog: vi.fn(),
  };
  return { params, ...renderHook(() => useBateriaActions(params)) };
}

describe("useBateriaActions", () => {
  beforeEach(() => vi.clearAllMocks());

  it("bloquea edición y borrado a quien no es administrador", async () => {
    const { params, result } = setup(false);
    await act(() => result.current.updateBateria(1));
    act(() => result.current.deleteBateria(1));
    expect(params.setStatus).toHaveBeenCalledWith("No tienes permisos para editar.");
    expect(params.setStatus).toHaveBeenCalledWith("No tienes permisos para eliminar.");
    expect(updateBateriaHandler).not.toHaveBeenCalled();
    expect(params.openConfirmDialog).not.toHaveBeenCalled();
  });

  it("permite al administrador editar y limpia la edición", async () => {
    vi.mocked(updateBateriaHandler).mockImplementation(async (_id, _nombre, _orden, callbacks) => {
      await callbacks.onSuccess();
      callbacks.onError("falló");
      throw new Error("falló");
    });
    const { params, result } = setup(true);
    await act(() => result.current.updateBateria(1));
    expect(updateBateriaHandler).toHaveBeenCalledWith(1, "Batería B", undefined, expect.anything());
    expect(params.setEditBateriaId).toHaveBeenCalledWith(null);
    expect(params.loadData).toHaveBeenCalled();
    expect(params.setStatus).toHaveBeenLastCalledWith("falló");
  });

  it("permite al administrador borrar tras confirmar", async () => {
    vi.mocked(deleteBateriaHandler).mockImplementation(async (_id, callbacks) => {
      await callbacks.onSuccess();
      callbacks.onError("falló");
      throw new Error("falló");
    });
    const { params, result } = setup(true);
    act(() => result.current.deleteBateria(1));
    await act(() => params.openConfirmDialog.mock.calls[0][0].onConfirm());
    expect(deleteBateriaHandler).toHaveBeenCalledWith(1, expect.anything());
    expect(params.loadData).toHaveBeenCalled();
    expect(params.setStatus).toHaveBeenLastCalledWith("falló");
  });
});
